"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cloneElement, forwardRef, type ReactElement, type ReactNode, useId, useRef, useState } from "react";
import { tooltip } from "../../generated/recipes/tooltip.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { warnOnce } from "../../utils/warn.ts";

export interface TooltipProviderProps extends BaseTooltip.Provider.Props {
  /** How long the pointer rests on something before its tooltip opens, in ms. @default 600 */
  delay?: number | undefined;
  /** How long a tooltip stays after the pointer has left, in ms. @default 0 */
  closeDelay?: number | undefined;
  /** After one has closed, how long the next one opens without a delay, in ms. @default 400 */
  timeout?: number | undefined;
}
/** Around a toolbar or the whole app: once one tooltip is open, those beside it open without a delay. */
export const TooltipProvider = BaseTooltip.Provider;

export interface TooltipProps
  extends Omit<BaseTooltip.Popup.Props, "children" | "content">,
    Pick<BaseTooltip.Root.Props, "open" | "defaultOpen" | "onOpenChange" | "disabled">,
    Pick<BaseTooltip.Positioner.Props, "side" | "align" | "sideOffset"> {
  /** One element, which can be focused: the tooltip is about it. */
  children: ReactElement;
  /** A few words. Nothing to press, and nothing that one has to know: on touch screens it is never seen. */
  content: ReactNode;
  /** The side it opens on, as long as there is room. @default "top" */
  side?: BaseTooltip.Positioner.Props["side"];
  /** Which edge of the element it lines up with. @default "center" */
  align?: BaseTooltip.Positioner.Props["align"];
  /** How far it is from the element, in px. @default 8 */
  sideOffset?: BaseTooltip.Positioner.Props["sideOffset"];
  /** How long the pointer rests on the element before it opens, in ms. @default that of the `TooltipProvider`, or 600 */
  delay?: number | undefined;
  /** Where the tooltip is put. @default document.body */
  container?: BaseTooltip.Portal.Props["container"];
}

/** Warns about an icon that only the tooltip names. */
function checkName(trigger: HTMLElement) {
  const named =
    trigger.textContent?.trim() ||
    ["aria-label", "aria-labelledby", "title"].some((name) => trigger.getAttribute(name)) ||
    (trigger as Partial<HTMLInputElement>).labels?.length ||
    trigger.querySelector("img[alt]:not([alt='']), [aria-label], title");
  if (!named) {
    warnOnce("Tooltip: what it is about has no name of its own. Give it an `aria-label`; a tooltip is not read as one.");
  }
}

/**
 * Says in a few words what an element does, while the pointer or the keyboard's focus is on it:
 * `<Tooltip content="굵게"><ActionButton icon={<BoldIcon />} aria-label="굵게" /></Tooltip>`.
 * It opens at once on focus and stays while the pointer is over it.
 */
export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip(
  {
    children,
    content,
    side = "top",
    align,
    sideOffset = 8,
    delay,
    container,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    className,
    ...props
  },
  ref,
) {
  const classes = tooltip();
  const pane = useGlass({ material: "neutral", elevation: "bar" });
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(defaultOpen ?? false);
  const empty = content === undefined || content === null || content === "" || content === false;
  const own = (children.props as { "aria-describedby"?: string | undefined })["aria-describedby"];
  const describedBy = [own, (open ?? shown) && !empty && !disabled && id].filter(Boolean).join(" ") || undefined;
  return (
    <BaseTooltip.Root
      open={open}
      defaultOpen={defaultOpen}
      disabled={disabled || empty}
      onOpenChange={(next, details) => {
        onOpenChange?.(next, details);
        if (details.isCanceled) return;
        setShown(next);
        if (next && trigger.current) checkName(trigger.current);
      }}
    >
      <BaseTooltip.Trigger
        ref={trigger}
        delay={delay}
        // On the element itself, as what it brings along would win over ours.
        render={cloneElement(children as ReactElement<{ "aria-describedby"?: string | undefined }>, { "aria-describedby": describedBy })}
      />
      <BaseTooltip.Portal container={container} {...useScopedTheme()}>
        <BaseTooltip.Positioner
          className={classes.positioner}
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={8}
        >
          <BaseTooltip.Popup
            id={id}
            role="tooltip"
            {...props}
            ref={useMergedRefs<HTMLDivElement>(ref, pane.ref)}
            className={withClass(cx(pane.className, classes.popup), className)}
          >
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
});
