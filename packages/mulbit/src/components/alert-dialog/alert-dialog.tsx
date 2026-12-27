"use client";

import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import {
  createContext,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useContext,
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
import { useMergedRefs } from "../../utils/refs.ts";
import { useReturnFocus } from "../../utils/use-return-focus.ts";
import { useSoftEdges } from "../../utils/use-soft-edges.ts";
import { warnOnce } from "../../utils/warn.ts";
import { ActionButton, type ActionButtonProps } from "../action-button/action-button.tsx";

interface Answering {
  /** The action is under way: nothing else can be answered and nothing closes. */
  busy: boolean;
  /** Keeps the dialog open until the work is done, and closes it if it went well. */
  waitFor: (work: PromiseLike<unknown>) => Promise<void>;
  cancel: RefObject<HTMLButtonElement | null>;
}

const AnsweringContext = createContext<Answering | null>(null);

function useAnswering(part: string): Answering {
  const answering = useContext(AnsweringContext);
  if (!answering) throw new Error(`[mulbit] AlertDialog.${part} has to be inside AlertDialog.Root.`);
  return answering;
}

export type AlertDialogRootProps<Payload = unknown> = BaseAlertDialog.Root.Props<Payload>;

/** Holds the state. Pressing beside the dialog never closes it. Escape does, unless an action is under way. */
export function AlertDialogRoot<Payload = unknown>({
  onOpenChange,
  onOpenChangeComplete,
  actionsRef,
  ...props
}: AlertDialogRootProps<Payload>) {
  const [busy, setBusy] = useState(false);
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
      // It fails with the work, so that an error nobody caught is reported as any other is.
      waitFor: async (work) => {
        waited.current = work;
        setBusy(true);
        let done = false;
        try {
          done = (await work) !== false;
        } finally {
          // If the dialog was closed from outside in the meantime, it may be open again for something else.
          if (waited.current === work) {
            waited.current = undefined;
            if (done) actions.current?.close();
            else setBusy(false);
          }
        }
      },
    }),
    [busy],
  );
  return (
    <AnsweringContext.Provider value={answering}>
      <BaseAlertDialog.Root<Payload>
        {...props}
        actionsRef={actions}
        onOpenChange={(open, details) => {
          if (!open && waited.current) return details.cancel();
          onOpenChange?.(open, details);
          if (details.isCanceled) setBusy(false);
        }}
        onOpenChangeComplete={(open) => {
          if (!open) {
            waited.current = undefined;
            // Only now, or the button would flash its label once more on the way out.
            setBusy(false);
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

export interface AlertDialogContentProps extends Omit<BaseAlertDialog.Popup.Props, "title">, AlertDialogVariants {
  /** What is asked, in one line: "사진을 삭제할까요?" */
  title?: ReactNode;
  /** What happens then, above all what cannot be undone. */
  description?: ReactNode;
  /** The answers: an `AlertDialog.Cancel` and then an `AlertDialog.Action`. */
  children?: ReactNode;
  /** Where the dialog is put. @default document.body */
  container?: BaseAlertDialog.Portal.Props["container"];
}

export const AlertDialogContent = forwardRef<HTMLDivElement, AlertDialogContentProps>(function AlertDialogContent(
  { title, description, container, className, children, ...props },
  ref,
) {
  const { cancel } = useAnswering("Content");
  const [variants, rest] = alertDialog.split(props);
  const classes = alertDialog(variants);
  const pane = useGlass({ material: "thick", elevation: "floating" });
  const edges = useSoftEdges();
  const returnFocus = useReturnFocus(rest.finalFocus !== undefined);
  if (!title && !rest["aria-label"] && !rest["aria-labelledby"]) {
    warnOnce("AlertDialog: give `AlertDialog.Content` a `title` or an `aria-label`.");
  }
  return (
    <BaseAlertDialog.Portal container={container} {...useScopedTheme()}>
      <BaseAlertDialog.Backdrop className={classes.backdrop} forceRender />
      <BaseAlertDialog.Viewport className={classes.viewport}>
        <BaseAlertDialog.Popup
          // The answer that changes nothing, whatever order the two are in.
          initialFocus={() => cancel.current ?? true}
          {...rest}
          ref={useMergedRefs<HTMLDivElement>(ref, pane.ref, returnFocus)}
          className={withClass(cx(pane.className, classes.popup), className)}
        >
          {(title || description) && (
            <div className={classes.text} ref={edges}>
              {title && <BaseAlertDialog.Title className={classes.title}>{title}</BaseAlertDialog.Title>}
              {description && (
                <BaseAlertDialog.Description className={classes.description}>{description}</BaseAlertDialog.Description>
              )}
            </div>
          )}
          <div className={classes.footer}>{children}</div>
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
  const off = busy || disabled;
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
  { tone = "brand", onClick, children, ...props },
  ref,
) {
  const labels = useLabels();
  const { busy, waitFor } = useAnswering("Action");
  return (
    <BaseAlertDialog.Close
      ref={ref}
      onClick={(event) => {
        const answer = onClick?.(event);
        const later = typeof (answer as PromiseLike<unknown> | undefined)?.then === "function";
        if (later) void waitFor(answer as PromiseLike<unknown>);
        if (later || answer === false) event.preventBaseUIHandler();
      }}
      render={
        <ActionButton {...props} variant={tone === "critical" ? "criticalSolid" : "brandSolid"} loading={busy}>
          {children ?? labels.confirm}
        </ActionButton>
      }
    />
  );
});
