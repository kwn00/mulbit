"use client";

import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import {
  createContext,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { alertDialog, type AlertDialogVariants } from "../../generated/recipes/alert-dialog.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { useLabels } from "../../labels.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { Named } from "../../utils/named.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useAnchored, usePopOut } from "../../utils/use-pop-out.ts";
import { useReturnFocus } from "../../utils/use-return-focus.ts";
import { useSoftEdges } from "../../utils/use-soft-edges.ts";
import { useVeil } from "../../utils/use-veil.ts";
import { ActionButton, type ActionButtonProps } from "../action-button/action-button.tsx";

interface Answering {
  /** The action that is under way: nothing else can be answered and nothing closes. */
  busy: string | undefined;
  /** Keeps the dialog open until the work of an action is done, and closes it if it went well. */
  waitFor: (work: PromiseLike<unknown>, action: string) => Promise<void>;
  cancel: RefObject<HTMLButtonElement | null>;
  /** Closes it as the answer that changes nothing does. */
  leave: () => void;
}

const AnsweringContext = createContext<Answering | null>(null);
/** Whether the dialog lies over its button. Its answers are all grey then, as they lie one over the other. */
const AnchoredContext = createContext(false);

function useAnswering(part: string): Answering {
  const answering = useContext(AnsweringContext);
  if (!answering) throw new Error(`[mulbit] AlertDialog.${part} has to be inside AlertDialog.Root.`);
  return answering;
}

export type AlertDialogRootProps<Payload = unknown> = BaseAlertDialog.Root.Props<Payload>;

/**
 * Holds the state. Pressing beside the dialog does not close it, unless it is `anchored` to its button. Escape
 * does, unless an action is under way.
 */
export function AlertDialogRoot<Payload = unknown>({
  onOpenChange,
  onOpenChangeComplete,
  actionsRef,
  ...props
}: AlertDialogRootProps<Payload>) {
  const [busy, setBusy] = useState<string>();
  /** How many actions have come to an end that lets it close. */
  const [done, setDone] = useState(0);
  /** What the dialog waits for just now. */
  const waited = useRef<PromiseLike<unknown>>(undefined);
  const cancel = useRef<HTMLButtonElement>(null);
  const actions = useRef<BaseAlertDialog.Root.Actions>(null);
  useImperativeHandle(actionsRef, () => ({
    close: () => actions.current?.close(),
    unmount: () => actions.current?.unmount(),
  }));
  const answering = useMemo<Answering>(
    () => ({
      busy,
      cancel,
      leave: () => actions.current?.close(),
      // It fails with the work, so that an error nobody caught is reported as any other is.
      waitFor: async (work, action) => {
        waited.current = work;
        setBusy(action);
        let well = false;
        try {
          well = (await work) !== false;
        } finally {
          // If the dialog was closed from outside in the meantime, it may be open again for something else.
          if (waited.current === work) {
            waited.current = undefined;
            if (well) {
              actions.current?.close();
              setDone((before) => before + 1);
            } else setBusy(undefined);
          }
        }
      },
    }),
    [busy],
  );
  // Whoever holds its state may have kept it open. Then it can be answered again.
  useEffect(() => {
    if (done && props.open) setBusy(undefined);
  }, [done, props.open]);
  return (
    <AnsweringContext.Provider value={answering}>
      <BaseAlertDialog.Root<Payload>
        {...props}
        actionsRef={actions}
        onOpenChange={(open, details) => {
          if (!open && waited.current) return details.cancel();
          onOpenChange?.(open, details);
          if (details.isCanceled) setBusy(undefined);
        }}
        onOpenChangeComplete={(open) => {
          if (!open) {
            waited.current = undefined;
            // Only now, or the button would flash its label once more on the way out.
            setBusy(undefined);
          }
          onOpenChangeComplete?.(open);
        }}
      />
    </AnsweringContext.Provider>
  );
}

export type AlertDialogHandle<Payload = unknown> = BaseAlertDialog.Handle<Payload>;
/**
 * Joins an `AlertDialog.Root` with triggers that are somewhere else: give both the same `handle`. It also opens
 * and closes the dialog from code. Make it once, outside of the component.
 */
export const createAlertDialogHandle = BaseAlertDialog.createHandle;

export type AlertDialogTriggerProps<Payload = unknown> = BaseAlertDialog.Trigger.Props<Payload>;
/** What opens the dialog: `<AlertDialog.Trigger render={<ActionButton />}>`. */
export const AlertDialogTrigger = BaseAlertDialog.Trigger;

export interface AlertDialogContentProps extends Omit<BaseAlertDialog.Popup.Props, "title">, Omit<AlertDialogVariants, "tone"> {
  /** What is asked, in one line: "사진을 삭제할까요?" */
  title?: ReactNode;
  /** What happens then, above all what cannot be undone. */
  description?: ReactNode;
  /** The answers: an `AlertDialog.Cancel` and then an `AlertDialog.Action`. */
  children?: ReactNode;
  /**
   * It comes out of its button and lies over it, with the answers one over the other: for a choice that belongs
   * to what was just pressed. Pressing beside it is the same as `AlertDialog.Cancel`. Opened from code it is in the
   * middle of the screen. @default false
   */
  anchored?: boolean | undefined;
  /** Where the dialog is put. @default document.body */
  container?: BaseAlertDialog.Portal.Props["container"];
}

export const AlertDialogContent = forwardRef<HTMLDivElement, AlertDialogContentProps>(function AlertDialogContent(
  { title, description, container, className, children, ...props },
  ref,
) {
  const { cancel, leave } = useAnswering("Content");
  /** Whether what is pressed is beside the dialog. */
  const beside = useRef(false);
  const footer = useRef<HTMLDivElement>(null);
  /** Whether the press came while the answers could not be pressed yet (`hold` in the recipe). */
  const early = useRef(false);
  const [variants, rest] = alertDialog.split(props);
  const classes = alertDialog(variants);
  const pane = useGlass({ material: "thick", elevation: "floating" });
  const anchored = !!variants.anchored;
  const popOut = usePopOut({ far: !anchored });
  const place = useAnchored(anchored);
  const edges = useSoftEdges();
  const veil = useVeil();
  const returnFocus = useReturnFocus(rest.finalFocus !== undefined);
  return (
    <BaseAlertDialog.Portal container={container} {...useScopedTheme()}>
      <Named part="AlertDialog" by={title || rest["aria-label"] || rest["aria-labelledby"]} />
      <BaseAlertDialog.Backdrop ref={veil} className={classes.backdrop} forceRender />
      <BaseAlertDialog.Viewport
        className={classes.viewport}
        onPointerDownCapture={(event) => {
          early.current = getComputedStyle(footer.current ?? event.currentTarget).pointerEvents === "none";
        }}
        onMouseDownCapture={(event) => {
          // It would take the focus away from the answer that has it.
          if (early.current) event.preventDefault();
        }}
        onClickCapture={(event) => {
          // A finger that goes up after that would still press an answer. Keys and screen readers press without a pointer.
          if (!early.current || !event.detail) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        onPointerDown={(event) => {
          beside.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          // A press that began in the dialog and ends beside it, as when text is marked, is a click on what is around both.
          if (anchored && beside.current && event.target === event.currentTarget) leave();
        }}
      >
        <BaseAlertDialog.Popup
          // The answer that changes nothing, whatever order the two are in.
          initialFocus={() => cancel.current ?? true}
          {...rest}
          ref={useMergedRefs<HTMLDivElement>(ref, pane.ref, place, popOut, returnFocus)}
          className={withClass(cx(pane.className, classes.popup), className)}
        >
          <div className={classes.content}>
            {(title || description) && (
              <div className={classes.text} ref={edges}>
                {title && <BaseAlertDialog.Title className={classes.title}>{title}</BaseAlertDialog.Title>}
                {description && (
                  <BaseAlertDialog.Description className={classes.description}>{description}</BaseAlertDialog.Description>
                )}
              </div>
            )}
            <div className={classes.footer} ref={footer}>
              <AnchoredContext.Provider value={anchored}>{children}</AnchoredContext.Provider>
            </div>
          </div>
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Viewport>
    </BaseAlertDialog.Portal>
  );
});

export interface AlertDialogCancelProps extends Omit<ActionButtonProps, "variant" | "loading" | "render"> {}

/** Closes the dialog and changes nothing. It has the focus at first, and says "취소" if it is given no label. */
export const AlertDialogCancel = forwardRef<HTMLButtonElement, AlertDialogCancelProps>(function AlertDialogCancel(
  { children, disabled, ...props },
  ref,
) {
  const labels = useLabels();
  const { busy, cancel } = useAnswering("Cancel");
  const off = !!busy || disabled;
  return (
    <BaseAlertDialog.Close
      disabled={off}
      ref={useMergedRefs<HTMLButtonElement>(ref, cancel)}
      render={
        <ActionButton {...props} variant="neutralWeak" disabled={off}>
          {children ?? labels.cancel}
        </ActionButton>
      }
    />
  );
});

export interface AlertDialogActionProps extends Omit<ActionButtonProps, "variant" | "loading" | "render" | "onClick"> {
  /** `critical` for what destroys something. @default "brand" */
  tone?: "brand" | "critical" | undefined;
  /**
   * Does it. The dialog then closes. Given a promise it stays open, with a spinner in the button, until
   * the promise settles: it closes if that went well and stays open if it failed or gave back `false`.
   */
  onClick?: ((event: MouseEvent<HTMLButtonElement>) => unknown) | undefined;
}

/** Does what was asked about. It says "확인" if it is given no label, but the name of the action is better. */
export const AlertDialogAction = forwardRef<HTMLButtonElement, AlertDialogActionProps>(function AlertDialogAction(
  { tone = "brand", onClick, disabled, children, className, ...props },
  ref,
) {
  const labels = useLabels();
  const { busy, waitFor } = useAnswering("Action");
  const own = useId();
  const grey = useContext(AnchoredContext);
  return (
    <BaseAlertDialog.Close
      ref={ref}
      onClick={(event) => {
        const answer = onClick?.(event);
        const later = typeof (answer as PromiseLike<unknown> | undefined)?.then === "function";
        if (later) void waitFor(answer as PromiseLike<unknown>, own);
        if (later || answer === false) event.preventBaseUIHandler();
      }}
      render={
        <ActionButton
          {...props}
          className={cx(grey && alertDialog({ tone }).action, className)}
          variant={grey ? "neutralWeak" : tone === "critical" ? "criticalSolid" : "brandSolid"}
          loading={busy === own}
          disabled={disabled || (!!busy && busy !== own)}
        >
          {children ?? labels.confirm}
        </ActionButton>
      }
    />
  );
});
