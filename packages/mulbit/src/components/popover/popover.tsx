"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { forwardRef, type ReactNode } from "react";
import { popover } from "../../generated/recipes/popover.ts";
import { type GlassMaterial, useGlass } from "../../glass/use-glass.ts";
import { CloseIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useReturnFocus } from "../../utils/use-return-focus.ts";
import { useSoftEdges } from "../../utils/use-soft-edges.ts";
import { warnOnce } from "../../utils/warn.ts";

export type PopoverRootProps<Payload = unknown> = BasePopover.Root.Props<Payload>;
/** Holds the state. The page around it stays usable, unless it is `modal`. */
export const PopoverRoot = BasePopover.Root;

export type PopoverHandle<Payload = unknown> = BasePopover.Handle<Payload>;
/**
 * Joins a `Popover.Root` with triggers that are somewhere else: give both the same `handle`. It also opens and
 * closes the popover from code. Make it once, outside of the component.
 */
export const createPopoverHandle = BasePopover.createHandle;

export type PopoverTriggerProps<Payload = unknown> = BasePopover.Trigger.Props<Payload>;
/** What opens it: `<Popover.Trigger render={<ActionButton />}>`. */
export const PopoverTrigger = BasePopover.Trigger;

export type PopoverCloseProps = BasePopover.Close.Props;
/** Closes it when pressed: `<Popover.Close render={<ActionButton size="small" />}>`. */
export const PopoverClose = BasePopover.Close;

export interface PopoverContentProps
  extends Omit<BasePopover.Popup.Props, "title">,
    Pick<BasePopover.Positioner.Props, "side" | "align" | "sideOffset"> {
  /** What it is about. Without one the popover needs an `aria-label`. */
  title?: ReactNode;
  description?: ReactNode;
  /** Which side of the trigger it opens on. It turns to another one where there is no room. @default "bottom" */
  side?: BasePopover.Positioner.Props["side"];
  /** Which edge of the trigger it lines up with. @default "center" */
  align?: BasePopover.Positioner.Props["align"];
  /** How far from the trigger, in px. @default 8 */
  sideOffset?: BasePopover.Positioner.Props["sideOffset"];
  /** A round button in the corner that closes it. @default false */
  showCloseButton?: boolean | undefined;
  /** `thick` reads better when there are inputs or a lot of text in it. @default "regular" */
  material?: GlassMaterial | undefined;
  /** Where the popover is put. @default document.body */
  container?: BasePopover.Portal.Props["container"];
}

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent(
  {
    title,
    description,
    side = "bottom",
    align = "center",
    sideOffset = 8,
    showCloseButton = false,
    material = "regular",
    container,
    className,
    children,
    ...props
  },
  ref,
) {
  const labels = useLabels();
  const classes = popover({ closable: showCloseButton });
  const pane = useGlass({ material, elevation: "floating" });
  const edges = useSoftEdges();
  const returnFocus = useReturnFocus(props.finalFocus !== undefined);
  if (!title && !props["aria-label"] && !props["aria-labelledby"]) {
    warnOnce("Popover: give `Popover.Content` a `title` or an `aria-label`.");
  }
  return (
    <BasePopover.Portal container={container} {...useScopedTheme()}>
      <BasePopover.Positioner className={classes.positioner} side={side} align={align} sideOffset={sideOffset} collisionPadding={12}>
        <BasePopover.Popup
          {...props}
          ref={useMergedRefs<HTMLDivElement>(ref, pane.ref, returnFocus)}
          className={withClass(cx(pane.className, classes.popup), className)}
        >
          {/* Without words it still keeps what follows clear of the button. */}
          {(title || description || showCloseButton) && (
            <div className={classes.header}>
              {title && <BasePopover.Title className={classes.title}>{title}</BasePopover.Title>}
              {description && (
                <BasePopover.Description className={classes.description}>{description}</BasePopover.Description>
              )}
            </div>
          )}
          {children && (
            <div className={classes.body} ref={edges}>
              {children}
            </div>
          )}
          {/* Last in the order of focus, first in the corner. */}
          {showCloseButton && (
            <BasePopover.Close className={classes.close} aria-label={labels.close}>
              <CloseIcon width="16" height="16" />
            </BasePopover.Close>
          )}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
});
