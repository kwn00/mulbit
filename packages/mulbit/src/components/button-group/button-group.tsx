"use client";

import { Toggle } from "@base-ui/react/toggle";
import { Toolbar as Base } from "@base-ui/react/toolbar";
import { type ComponentPropsWithoutRef, createContext, type FocusEvent, forwardRef, isValidElement, type ReactNode, type Ref, useContext } from "react";
import { type ButtonGroupVariants, buttonGroup } from "../../generated/recipes/button-group.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { buttonProps } from "../../utils/button-props.ts";
import { cx, withClass } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useOverflowFade } from "../../utils/use-overflow-fade.ts";
import { warnOnce } from "../../utils/warn.ts";
import { ActionButton, type ActionButtonProps } from "../action-button/action-button.tsx";

const Size = createContext<ButtonGroupVariants["size"]>(undefined);
/** Whether there is a toolbar around the group already, to which the arrow keys belong. */
const InToolbar = createContext(false);
/** Whether the whole toolbar is off. The button drawn for an item has to be told, as its own `disabled` comes first. */
const Off = createContext(false);

/** Whether it is drawn as a link, which has to stay one: a toolbar would make a button of it. */
const isLink = (render: unknown): boolean =>
  isValidElement<object>(render) && (render.type === "a" || "href" in render.props || "to" in render.props);

/** What an icon may take where a group scrolls, in px. The first is `--mulbit-button-group-least` in a bar. */
const [LEAST, MOST] = [28, 43];
/** A line between two items, with the room on either side of it. */
const LINE = 5;

/**
 * Where a group scrolls, its icons go a little apart until the last one in sight is cut through the middle. With its
 * end between two of them it would look as if there were no more.
 */
function cutThrough(row: HTMLElement, items: HTMLElement[]): void {
  const room = row.clientWidth;
  const widths = items.map((item) => (item.matches("[class*=iconOnly]") ? 0 : Math.max(LINE, item.offsetWidth)));
  /** How much of the last one is in sight. Nothing if all are. */
  const share = (least: number) => {
    let at = 4;
    for (const width of widths) {
      const wide = width || least;
      if (at + wide > room) return width === LINE ? 0 : (room - at) / wide;
      at += wide + 2;
    }
    return undefined;
  };
  let least = LEAST;
  while (least < MOST && Math.abs((share(least) ?? 0.5) - 0.5) > 0.15) least++;
  if (room && least > LEAST && least < MOST) row.style.setProperty("--mulbit-button-group-least", `${least}px`);
  else row.style.removeProperty("--mulbit-button-group-least");
}

/** Brings what the keyboard goes to out of the soft side of a group that scrolls. A browser stops as soon as it sees most of it. */
function reveal({ currentTarget: row, target }: FocusEvent<HTMLElement>): void {
  // What is drawn elsewhere, such as the menu of an item, is heard here too.
  if (!row.contains(target) || !target.matches(":focus-visible")) return;
  const [around, item] = [row.getBoundingClientRect(), target.getBoundingClientRect()];
  const soft = Math.min(24, around.width / 4, (around.width - item.width) / 2);
  row.scrollLeft += Math.max(0, item.right - around.right + soft) || Math.min(0, item.left - around.left - soft);
}

export interface ButtonGroupProps extends Omit<Base.Root.Props, "color">, Omit<ButtonGroupVariants, "layout"> {
  /** `thin` lets more of what is behind through, `regular` is calmer. @default "regular" */
  material?: "thin" | "regular" | undefined;
}

/**
 * Buttons that belong together, on one pane of glass. It is one stop for the tab key; the arrow keys go
 * from button to button. Give it an `aria-label`.
 */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { material = "regular", size, className, children, ...props },
  ref,
) {
  const inToolbar = useContext(InToolbar);
  const pane = useGlass({ material, elevation: "bar", interactive: true });
  const around = useContext(Size);
  const sized = size ?? around;
  const { orientation, loopFocus, ...group } = props;
  const classes = buttonGroup({ size: sized });
  const common = {
    ref: useMergedRefs<HTMLDivElement>(ref, pane.ref),
    className: withClass(cx(pane.className, classes.root), className),
  };
  const fade = useOverflowFade(cutThrough);
  return (
    <Size.Provider value={sized}>
      {inToolbar ? (
        <Base.Group {...group} {...common}>
          {/* By itself it would be a stop for the tab key in some browsers, as soon as it scrolls. */}
          <div ref={fade} className={classes.items} onFocus={reveal} tabIndex={-1} data-base-ui-swipe-ignore="x">
            {children}
          </div>
        </Base.Group>
      ) : (
        <Base.Root {...props} {...common}>
          {children}
        </Base.Root>
      )}
    </Size.Provider>
  );
});

export interface ToolbarProps extends Omit<Base.Root.Props, "color"> {
  /** The size of all that is in it. @default "medium" */
  size?: ButtonGroupVariants["size"];
}

/**
 * A row of glass over the content: a `<ButtonGroup>` for icons that belong together, and a `<ToolbarButton>` for
 * each button that stands alone, such as one with words or the one that finishes everything. All of it is one
 * stop for the tab key. Give it an `aria-label`. Where it floats is up to the page.
 *
 * Where there is too little room, icons move together until they are 28px wide, and then their groups scroll to the
 * side. The label of a `<ToolbarButton>` is cut only when no group can get narrower.
 */
export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar({ size, className, ...props }, ref) {
  return (
    <InToolbar.Provider value>
      <Size.Provider value={size}>
        <Off.Provider value={!!props.disabled}>
          <Base.Root {...props} ref={ref} className={withClass(buttonGroup().bar, className)} />
        </Off.Provider>
      </Size.Provider>
    </InToolbar.Provider>
  );
});

export interface ToolbarButtonProps extends ActionButtonProps {
  /** `brandSolid` for the one that finishes what is done here. @default "glass" */
  variant?: ActionButtonProps["variant"];
}

/** An `ActionButton` in a `<Toolbar>`, on glass of its own. */
export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(function ToolbarButton(
  { variant = "glass", disabled: own = false, size, className, ...props },
  ref,
) {
  const around = useContext(Size);
  const sized = size ?? around;
  const disabled = own || useContext(Off);
  // There is one size less for a group, `xsmall`, and what is written for all of them suits that.
  const classes = buttonGroup({ size: sized as ButtonGroupVariants["size"], layout: props.icon ? "iconOnly" : "withText" });
  const button = <ActionButton {...props} size={sized} variant={variant} disabled={disabled} className={cx(classes.button, className)} />;
  if (isLink(props.render)) return <Base.Link ref={ref as Ref<HTMLElement> as Ref<HTMLAnchorElement>} render={button} />;
  return <Base.Button ref={ref} disabled={disabled} focusableWhenDisabled={false} render={button} />;
});

export interface ToolbarSpacerProps extends ComponentPropsWithoutRef<"div"> {}

/** Takes the room that is left in a `<Toolbar>`, so that what follows stands at the other end. */
export const ToolbarSpacer = forwardRef<HTMLDivElement, ToolbarSpacerProps>(function ToolbarSpacer({ className, ...props }, ref) {
  return <div {...props} ref={ref} aria-hidden className={cx(buttonGroup().spacer, className)} />;
});

export interface ButtonGroupItemProps extends Omit<Base.Button.Props, "color"> {
  /** An icon before the label, or alone. Alone, the button needs an `aria-label`. */
  icon?: ReactNode;
  /** Makes it a toggle, such as "굵게" in an editor. */
  pressed?: boolean | undefined;
  /** Makes it a toggle that looks after itself, and says how it starts. */
  defaultPressed?: boolean | undefined;
  onPressedChange?: ((pressed: boolean, details: Toggle.ChangeEventDetails) => void) | undefined;
}

/** With `render={<a href="/share" />}` it is a link. */
export const ButtonGroupItem = forwardRef<HTMLButtonElement, ButtonGroupItemProps>(function ButtonGroupItem(
  { icon, pressed, defaultPressed, onPressedChange, className, children, ...props },
  ref,
) {
  const alone = !!icon && !children;
  const classes = buttonGroup({ size: useContext(Size), layout: alone ? "iconOnly" : "withText" });
  if (alone && !props["aria-label"] && !props["aria-labelledby"]) {
    warnOnce("ButtonGroupItem: a button with only an icon needs an `aria-label`.");
  }
  const content = (
    <>
      {icon && (
        <span className={classes.icon} aria-hidden>
          {icon}
        </span>
      )}
      {children && <span className={classes.text}>{children}</span>}
    </>
  );
  const classNames = withClass(classes.item, className);
  if (isLink(props.render)) {
    const { nativeButton, focusableWhenDisabled, ...link } = props;
    return (
      <Base.Link
        {...(buttonProps(link as ComponentPropsWithoutRef<"button">, { render: link.render }) as Base.Link.Props)}
        ref={ref as Ref<HTMLElement> as Ref<HTMLAnchorElement>}
        className={classNames as Base.Link.Props["className"]}
      >
        {content}
      </Base.Link>
    );
  }
  const toggles = pressed !== undefined || defaultPressed !== undefined || !!onPressedChange;
  return (
    <Base.Button
      {...(toggles && { render: <Toggle pressed={pressed} defaultPressed={defaultPressed} onPressedChange={onPressedChange} /> })}
      {...props}
      ref={ref}
      className={classNames}
    >
      {content}
    </Base.Button>
  );
});

export interface ButtonGroupSeparatorProps extends Omit<Base.Separator.Props, "orientation"> {}

/** A hairline between two buttons that do different kinds of things. */
export const ButtonGroupSeparator = forwardRef<HTMLDivElement, ButtonGroupSeparatorProps>(function ButtonGroupSeparator(
  { className, ...props },
  ref,
) {
  return <Base.Separator {...props} ref={ref} className={withClass(buttonGroup().separator, className)} />;
});
