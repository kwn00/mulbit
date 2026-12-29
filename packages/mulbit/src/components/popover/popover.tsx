"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { forwardRef, type ReactNode } from "react";
import { popover } from "../../generated/recipes/popover.ts";
import { type GlassMaterial, useGlass } from "../../glass/use-glass.ts";
import { CloseIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { LayerProvider, useInLayer, useLayer } from "../../utils/layers.ts";
import { Named } from "../../utils/named.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useFirstFocus } from "../../utils/use-first-focus.ts";
import { over, overGlass, useAnchor, usePopOut } from "../../utils/use-pop-out.ts";
import { useReturnFocus } from "../../utils/use-return-focus.ts";
import { useSoftEdges } from "../../utils/use-soft-edges.ts";
import { useOpenerFocus } from "./use-opener-focus.ts";

export type PopoverRootProps<Payload = unknown> = BasePopover.Root.Props<Payload>;
/** Holds the state. The page around it stays usable, unless it is `modal`. */
export function PopoverRoot<Payload = unknown>({ onOpenChange, ...props }: PopoverRootProps<Payload>) {
  const { layer, isKept } = useLayer();
  return (
    <LayerProvider value={layer}>
      <BasePopover.Root<Payload> {...props} onOpenChange={(open, details) => void (isKept(open, details) || onOpenChange?.(open, details))} />
    </LayerProvider>
  );
}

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
    Pick<BasePopover.Positioner.Props, "side" | "align"> {
  /** What it is about. Without one the popover needs an `aria-label`. */
  title?: ReactNode;
  description?: ReactNode;
  /** Which side of the trigger it opens on. It turns to another one where there is no room. @default "bottom" */
  side?: BasePopover.Positioner.Props["side"];
  /** Which edge of the trigger it lines up with. @default "center" */
  align?: BasePopover.Positioner.Props["align"];
  /**
   * How far from the trigger, in px. `"over"` puts it in the place of the trigger, which turns into the popover
   * and comes back when it closes. @default "over" for a trigger that is a pane of glass itself, otherwise 8
   */
  sideOffset?: BasePopover.Positioner.Props["sideOffset"] | "over";
  /** A round button in the corner that closes it. @default false */
  showCloseButton?: boolean | undefined;
  /** `regular` shows more of what is behind it. Its text then has to be `color.fg.on-glass`. @default "thick" */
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
    sideOffset,
    showCloseButton = false,
    material = "thick",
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
  const popOut = usePopOut();
  const { anchor, anchorRef } = useAnchor();
  const { popup, initialFocus } = useFirstFocus();
  const edges = useSoftEdges();
  const returnFocus = useReturnFocus(props.finalFocus !== undefined);
  return (
    <BasePopover.Portal container={container} {...useScopedTheme()}>
      <Named part="Popover" by={title || props["aria-label"] || props["aria-labelledby"]} />
      <BasePopover.Positioner className={classes.positioner} anchor={anchor} side={side} align={align} sideOffset={sideOffset === "over" ? over : (sideOffset ?? ((given) => overGlass(popup.current, given, 8)))} collisionPadding={12}>
        <BasePopover.Popup
          {...props}
          initialFocus={props.initialFocus ?? initialFocus}
          ref={useMergedRefs<HTMLDivElement>(ref, popup, pane.ref, anchorRef, popOut, returnFocus, useOpenerFocus(), useInLayer(true))}
          className={withClass(cx(pane.className, classes.popup), className)}
        >
          <div className={classes.content}>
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
          </div>
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
});
