"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { type ComponentPropsWithoutRef, createContext, forwardRef, type ReactNode, useContext } from "react";
import { dialog, type DialogVariants } from "../../generated/recipes/dialog.ts";
import { type GlassMaterial, useGlass } from "../../glass/use-glass.ts";
import { CloseIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { LayerProvider, useLayer } from "../../utils/layers.ts";
import { Named } from "../../utils/named.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useFirstFocus } from "../../utils/use-first-focus.ts";
import { usePopOut } from "../../utils/use-pop-out.ts";
import { useReturnFocus } from "../../utils/use-return-focus.ts";
import { useSoftEdges } from "../../utils/use-soft-edges.ts";
import { useVeil } from "../../utils/use-veil.ts";

/** Whether the page behind can still be used, so that nothing may lie over it. */
const ModelessContext = createContext(false);

export type DialogRootProps<Payload = unknown> = BaseDialog.Root.Props<Payload>;
/** Holds the state. The page behind cannot be used while it is open, unless `modal` is `false` or `"trap-focus"`. */
export function DialogRoot<Payload = unknown>({ onOpenChange, ...props }: DialogRootProps<Payload>) {
  const { layer, isKept } = useLayer();
  return (
    <LayerProvider value={layer}>
      <ModelessContext.Provider value={props.modal !== undefined && props.modal !== true}>
        <BaseDialog.Root<Payload> {...props} onOpenChange={(open, details) => void (isKept(open, details) || onOpenChange?.(open, details))} />
      </ModelessContext.Provider>
    </LayerProvider>
  );
}

export type DialogHandle<Payload = unknown> = BaseDialog.Handle<Payload>;
/**
 * Joins a `Dialog.Root` with triggers that are somewhere else: give both the same `handle`. It also opens and
 * closes the dialog from code. Make it once, outside of the component.
 */
export const createDialogHandle = BaseDialog.createHandle;

export type DialogTriggerProps<Payload = unknown> = BaseDialog.Trigger.Props<Payload>;
/** What opens the dialog: `<Dialog.Trigger render={<ActionButton />}>`. */
export const DialogTrigger = BaseDialog.Trigger;

export type DialogCloseProps = BaseDialog.Close.Props;
/** Closes the dialog when pressed: `<Dialog.Close render={<ActionButton variant="neutralWeak" />}>`. */
export const DialogClose = BaseDialog.Close;

export interface DialogContentProps
  extends Omit<BaseDialog.Popup.Props, "title">,
    Omit<DialogVariants, "closable" | "footerLayout" | "modeless"> {
  /** What it is about. Without one the dialog needs an `aria-label`. */
  title?: ReactNode;
  description?: ReactNode;
  /** A round button in the corner that closes the dialog. @default true */
  showCloseButton?: boolean | undefined;
  /** @default "thick" */
  material?: GlassMaterial | undefined;
  /** Where the dialog is put. @default document.body */
  container?: BaseDialog.Portal.Props["container"];
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { title, description, showCloseButton = true, material = "thick", container, size, className, children, ...props },
  ref,
) {
  const labels = useLabels();
  const modeless = useContext(ModelessContext);
  const classes = dialog({ size, closable: showCloseButton, modeless });
  const pane = useGlass({ material, elevation: "floating" });
  const popOut = usePopOut({ far: true });
  const { popup, initialFocus } = useFirstFocus();
  const veil = useVeil();
  const returnFocus = useReturnFocus(props.finalFocus !== undefined);
  return (
    <BaseDialog.Portal container={container} {...useScopedTheme()}>
      <Named part="Dialog" by={title || props["aria-label"] || props["aria-labelledby"]} />
      {/* Over another dialog as well: a veil of its own tells the two apart. */}
      {!modeless && <BaseDialog.Backdrop ref={veil} className={classes.backdrop} forceRender />}
      <BaseDialog.Viewport className={classes.viewport}>
        <BaseDialog.Popup
          {...props}
          initialFocus={props.initialFocus ?? initialFocus}
          ref={useMergedRefs<HTMLDivElement>(ref, popup, pane.ref, popOut, returnFocus)}
          className={withClass(cx(pane.className, classes.popup), className)}
        >
          <div className={classes.content}>
            {/* Without words it still keeps what follows clear of the button. */}
            {(title || description || showCloseButton) && (
              <div className={classes.header}>
                {title && <BaseDialog.Title className={classes.title}>{title}</BaseDialog.Title>}
                {description && (
                  <BaseDialog.Description className={classes.description}>{description}</BaseDialog.Description>
                )}
              </div>
            )}
            {children}
            {/* Last in the order of focus, first in the corner. */}
            {showCloseButton && (
              <BaseDialog.Close className={classes.close} aria-label={labels.close}>
                <CloseIcon width="18" height="18" />
              </BaseDialog.Close>
            )}
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
});

export interface DialogBodyProps extends ComponentPropsWithoutRef<"div"> {}
/** What the dialog is about. It scrolls by itself when it is too long, between the title and the footer. */
export const DialogBody = forwardRef<HTMLDivElement, DialogBodyProps>(function DialogBody({ className, ...props }, ref) {
  return <div {...props} ref={useMergedRefs<HTMLDivElement>(ref, useSoftEdges())} className={cx(dialog().body, className)} />;
});

export interface DialogFooterProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * `row` puts the answers side by side, and one over the other as soon as a label needs more than half
   * of the width. `stack` always puts them one over the other, the last one on top.
   * @default "row"
   */
  layout?: DialogVariants["footerLayout"];
}
/** The answers, at most two. The one that goes on comes last. */
export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(function DialogFooter(
  { layout, className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={cx(dialog({ footerLayout: layout }).footer, className)} />;
});
