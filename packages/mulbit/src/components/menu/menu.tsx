"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import {
  Children,
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  useCallback,
  useContext,
  useId,
  useRef,
} from "react";
import { menu, type MenuVariants } from "../../generated/recipes/menu.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { CheckIcon, ChevronRightIcon } from "../../icons.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { lettersOf, useKoreanTypeahead } from "../../utils/korean-typeahead.ts";
import { useInLayer } from "../../utils/layers.ts";
import { useAttached, useMergedRefs } from "../../utils/refs.ts";
import { over, useAnchor, usePopOut } from "../../utils/use-pop-out.ts";
import { useReturnFocus } from "../../utils/use-return-focus.ts";

const Size = createContext<MenuVariants["size"]>(undefined);
const useClasses = (tone?: MenuVariants["tone"]) => menu({ size: useContext(Size), tone });

export type MenuRootProps<Payload = unknown> = BaseMenu.Root.Props<Payload>;
export const MenuRoot = BaseMenu.Root;

export type MenuHandle<Payload = unknown> = BaseMenu.Handle<Payload>;
/**
 * Joins a `Menu.Root` with triggers that are somewhere else: give both the same `handle`. It also opens and
 * closes the menu from code. Make it once, outside of the component.
 */
export const createMenuHandle = BaseMenu.createHandle;

export type MenuTriggerProps<Payload = unknown> = BaseMenu.Trigger.Props<Payload>;
/** What opens the menu: `<Menu.Trigger render={<ActionButton />}>`. */
export const MenuTrigger = BaseMenu.Trigger;

interface PopupProps
  extends BaseMenu.Popup.Props,
    Pick<BaseMenu.Positioner.Props, "side" | "align" | "alignOffset" | "collisionPadding"> {
  sideOffset?: BaseMenu.Positioner.Props["sideOffset"] | "over";
  /** How far it stays from the edges of the screen, in px. @default 12 */
  collisionPadding?: BaseMenu.Positioner.Props["collisionPadding"];
  /** Where the menu is put. @default document.body */
  container?: BaseMenu.Portal.Props["container"];
}

/** The least a pointer has to move, in px, for a press to have been a drag to a row. */
const DRAG = 8;

/**
 * Pressing, moving to a row and letting go there chooses it. When the menu lies over its button, a slow press
 * also ends over a row without having gone there. That release is kept from the rows.
 */
function useFirstRelease() {
  const from = useRef<{ x: number; y: number } | "released">(undefined);
  const off = useRef<() => void>(undefined);
  const ref = useCallback((popup: HTMLElement | null) => {
    off.current?.();
    off.current = undefined;
    if (!popup) return;
    const page = popup.ownerDocument;
    from.current = undefined;
    const move = (event: MouseEvent) => {
      if (event.buttons === 0) from.current = "released";
      else from.current ??= { x: event.clientX, y: event.clientY };
    };
    page.addEventListener("mousemove", move, { passive: true, capture: true });
    off.current = () => page.removeEventListener("mousemove", move, { capture: true });
  }, []);
  const end = (event: ReactMouseEvent) => {
    const start = from.current;
    from.current = "released";
    if (start === "released") return;
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) >= DRAG) return;
    event.stopPropagation();
    // The button waits for it on the page, to know that the next one over a row is a press of its own. So it comes from
    // beside the rows, where the menu does not take it for a press that ended elsewhere.
    const { clientX, clientY, button } = event;
    event.currentTarget.parentElement?.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, clientX, clientY, button }));
  };
  return { ref, end };
}

/**
 * Rows get the focus from the pointer that goes over them. Safari draws a ring around whatever a script focuses, unless a
 * pointer has given the focus to something before, and there no button takes it. So the list says that it was a pointer.
 */
function tellPointer(list: HTMLElement) {
  const popup = list.closest("[role=menu]")!;
  const pointer = () => list.setAttribute("data-by-pointer", "");
  const key = () => list.removeAttribute("data-by-pointer");
  list.addEventListener("pointermove", pointer, { passive: true });
  list.addEventListener("pointerdown", pointer, { passive: true });
  popup.addEventListener("keydown", key, true);
  return () => {
    list.removeEventListener("pointermove", pointer);
    list.removeEventListener("pointerdown", pointer);
    popup.removeEventListener("keydown", key, true);
  };
}

const MenuPopup = forwardRef<HTMLDivElement, PopupProps>(function MenuPopup(
  { side, align, sideOffset, alignOffset, collisionPadding = 12, container, className, children, onKeyDownCapture, onMouseUpCapture, ...props },
  ref,
) {
  const classes = useClasses();
  const pane = useGlass({ material: "thick", elevation: "floating" });
  const popOut = usePopOut();
  const { anchor, anchorRef } = useAnchor();
  const release = useFirstRelease();
  const returnFocus = useReturnFocus(props.finalFocus !== undefined);
  const find = useKoreanTypeahead();
  const list = useAttached(tellPointer);
  return (
    <BaseMenu.Portal container={container} {...useScopedTheme()}>
      <BaseMenu.Positioner
        className={classes.positioner}
        anchor={anchor}
        side={side}
        align={align}
        sideOffset={sideOffset === "over" ? over : sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
      >
        <BaseMenu.Popup
          {...props}
          onMouseUpCapture={(event) => {
            onMouseUpCapture?.(event);
            release.end(event);
          }}
          onKeyDownCapture={(event) => {
            onKeyDownCapture?.(event);
            if (!event.defaultPrevented) find(event);
          }}
          ref={useMergedRefs<HTMLDivElement>(ref, pane.ref, anchorRef, popOut, release.ref, returnFocus, useInLayer())}
          className={withClass(cx(pane.className, classes.popup), className)}
        >
          <div ref={list} className={classes.list} role="presentation">
            {children}
          </div>
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
});

export interface MenuContentProps extends PopupProps {
  /** `small` is for a dense screen that is used with a mouse. @default "medium" */
  size?: MenuVariants["size"];
  /** The side of the trigger it opens on, as long as there is room. @default "bottom" */
  side?: PopupProps["side"];
  /** Which edge of the trigger it lines up with. @default "start" */
  align?: PopupProps["align"];
  /**
   * `"over"` puts it in the place of the trigger, which turns into the menu and comes back when it closes.
   * A number puts it beside the trigger, that many px away. @default "over"
   */
  sideOffset?: PopupProps["sideOffset"];
}

export const MenuContent = forwardRef<HTMLDivElement, MenuContentProps>(function MenuContent(
  { size, side = "bottom", align = "start", sideOffset = "over", ...props },
  ref,
) {
  return (
    <Size.Provider value={size}>
      <MenuPopup {...props} ref={ref} side={side} align={align} sideOffset={sideOffset} />
    </Size.Provider>
  );
});

/** What a row can hold besides its label. */
export interface MenuItemContentProps {
  /** An icon before the label. Give one to every row of a menu, or to none. */
  prefixIcon?: ReactNode;
  /** After the label, such as a shortcut or the value that is set. */
  suffix?: ReactNode;
  /** A second line that says what the label cannot. */
  description?: ReactNode;
}

type Named = MenuItemContentProps & { children?: ReactNode; "aria-label"?: string | undefined; label?: string | undefined };

/**
 * What Base UI finds a row by, for Latin letters. By itself it takes all that is in the row, with the letters of its
 * icon in front. What a component draws as the label cannot be known here, so that is left to it.
 */
function labelOf(children: ReactNode): string | undefined {
  const parts = Children.toArray(children);
  return parts.every((part) => typeof part !== "object") ? lettersOf(parts.join("")) || undefined : undefined;
}

/**
 * The inside of a row. Its name is the label alone: the description and the suffix are read after it,
 * and typing the first letters finds the row.
 */
function useRow(
  { prefixIcon, suffix, description, children, "aria-label": name, label }: Named,
  classes: ReturnType<typeof useClasses>,
  { tick, end }: { tick?: ReactNode; end?: ReactNode } = {},
) {
  const id = useId();
  const described = [description && `${id}-description`, suffix && `${id}-suffix`].filter(Boolean).join(" ");
  return {
    "aria-label": name,
    "aria-labelledby": described && !name ? `${id}-label` : undefined,
    "aria-describedby": described || undefined,
    label: label ?? labelOf(children),
    // For `useKoreanTypeahead`. Base UI keeps it to itself.
    "data-label": label,
    children: (
      <>
        {tick}
        {prefixIcon && (
          <span className={classes.icon} aria-hidden>
            {prefixIcon}
          </span>
        )}
        <span className={classes.text}>
          <span className={classes.label} id={`${id}-label`}>
            {children}
          </span>
          {description && (
            <span className={classes.description} id={`${id}-description`}>
              {description}
            </span>
          )}
        </span>
        {suffix && (
          <span className={classes.suffix} id={`${id}-suffix`}>
            {suffix}
          </span>
        )}
        {end}
      </>
    ),
  };
}

export interface MenuItemProps extends BaseMenu.Item.Props, MenuItemContentProps {
  /** `critical` is for what cannot be undone, such as deleting. It goes last. @default "neutral" */
  tone?: MenuVariants["tone"];
}
/** A command. It runs `onClick` and closes the menu, unless `closeOnClick` is `false`. */
export const MenuItem = forwardRef<HTMLElement, MenuItemProps>(function MenuItem(
  { tone, prefixIcon, suffix, description, children, className, "aria-label": name, ...props },
  ref,
) {
  const classes = useClasses(tone);
  const row = useRow({ prefixIcon, suffix, description, children, "aria-label": name, label: props.label }, classes);
  return <BaseMenu.Item {...row} {...props} ref={ref} className={withClass(classes.item, className)} />;
});

export interface MenuLinkItemProps extends BaseMenu.LinkItem.Props, MenuItemContentProps {
  /** Whether the menu closes when it is pressed. @default true */
  closeOnClick?: boolean | undefined;
}
/** A link. `render` takes the link of a router. */
export const MenuLinkItem = forwardRef<HTMLAnchorElement, MenuLinkItemProps>(function MenuLinkItem(
  // A router changes the page without loading it, and the menu would stay open over the new one.
  { closeOnClick = true, prefixIcon, suffix, description, children, className, "aria-label": name, ...props },
  ref,
) {
  const classes = useClasses();
  const row = useRow({ prefixIcon, suffix, description, children, "aria-label": name, label: props.label }, classes);
  return (
    <BaseMenu.LinkItem
      {...row}
      {...props}
      ref={ref}
      closeOnClick={closeOnClick}
      className={withClass(classes.item, className)}
    />
  );
});

export interface MenuCheckboxItemProps extends BaseMenu.CheckboxItem.Props, MenuItemContentProps {}
/** Something that is on or off. The menu stays open. */
export const MenuCheckboxItem = forwardRef<HTMLElement, MenuCheckboxItemProps>(function MenuCheckboxItem(
  { prefixIcon, suffix, description, children, className, "aria-label": name, ...props },
  ref,
) {
  const classes = useClasses();
  const row = useRow(
    { prefixIcon, suffix, description, children, "aria-label": name, label: props.label },
    classes,
    {
      tick: (
        <BaseMenu.CheckboxItemIndicator keepMounted className={classes.check} render={<span />}>
          <CheckIcon />
        </BaseMenu.CheckboxItemIndicator>
      ),
    },
  );
  return <BaseMenu.CheckboxItem {...row} {...props} ref={ref} className={withClass(classes.item, className)} />;
});

export interface MenuRadioItemProps extends BaseMenu.RadioItem.Props, MenuItemContentProps {}
/** One of several, of which one is chosen. The menu stays open. */
export const MenuRadioItem = forwardRef<HTMLElement, MenuRadioItemProps>(function MenuRadioItem(
  { prefixIcon, suffix, description, children, className, "aria-label": name, ...props },
  ref,
) {
  const classes = useClasses();
  const row = useRow(
    { prefixIcon, suffix, description, children, "aria-label": name, label: props.label },
    classes,
    {
      tick: (
        <BaseMenu.RadioItemIndicator keepMounted className={classes.check} render={<span />}>
          <CheckIcon />
        </BaseMenu.RadioItemIndicator>
      ),
    },
  );
  return <BaseMenu.RadioItem {...row} {...props} ref={ref} className={withClass(classes.item, className)} />;
});

interface LabelProps {
  /** The heading of the group. */
  label?: ReactNode;
}
function GroupLabel({ label }: LabelProps) {
  const classes = useClasses();
  return label ? <BaseMenu.GroupLabel className={classes.groupLabel}>{label}</BaseMenu.GroupLabel> : null;
}

export interface MenuGroupProps extends BaseMenu.Group.Props, LabelProps {}
export const MenuGroup = forwardRef<HTMLDivElement, MenuGroupProps>(function MenuGroup(
  { label, className, children, ...props },
  ref,
) {
  return (
    <BaseMenu.Group {...props} ref={ref} className={withClass(useClasses().group, className)}>
      <GroupLabel label={label} />
      {children}
    </BaseMenu.Group>
  );
});

export interface MenuRadioGroupProps extends Omit<BaseMenu.RadioGroup.Props<string>, "onValueChange">, LabelProps {
  /** Called with the value of the chosen row. */
  onValueChange?: ((value: string, details: BaseMenu.RadioGroup.ChangeEventDetails) => void) | undefined;
}
export const MenuRadioGroup = forwardRef<HTMLDivElement, MenuRadioGroupProps>(function MenuRadioGroup(
  { label, className, children, ...props },
  ref,
) {
  return (
    <BaseMenu.RadioGroup<string> {...props} ref={ref} className={withClass(useClasses().group, className)}>
      <GroupLabel label={label} />
      {children}
    </BaseMenu.RadioGroup>
  );
});

export interface MenuSeparatorProps extends ComponentPropsWithoutRef<"div"> {}
/** A line between groups. */
export const MenuSeparator = forwardRef<HTMLDivElement, MenuSeparatorProps>(function MenuSeparator(
  { className, ...props },
  ref,
) {
  return <BaseMenu.Separator {...props} ref={ref} className={cx(useClasses().separator, className)} />;
});

export type MenuSubProps = BaseMenu.SubmenuRoot.Props;
/** A menu in a menu, around `Menu.SubTrigger` and `Menu.SubContent`. */
export const MenuSub = BaseMenu.SubmenuRoot;

export interface MenuSubTriggerProps extends BaseMenu.SubmenuTrigger.Props, MenuItemContentProps {}
/** The row that opens the inner menu, by pointing at it, by pressing it or with an arrow key. */
export const MenuSubTrigger = forwardRef<HTMLElement, MenuSubTriggerProps>(function MenuSubTrigger(
  { prefixIcon, suffix, description, children, className, "aria-label": name, ...props },
  ref,
) {
  const classes = useClasses();
  const row = useRow(
    { prefixIcon, suffix, description, children, "aria-label": name, label: props.label },
    classes,
    {
      end: (
        <span className={classes.chevron} aria-hidden>
          <ChevronRightIcon />
        </span>
      ),
    },
  );
  return <BaseMenu.SubmenuTrigger {...row} {...props} ref={ref} className={withClass(classes.item, className)} />;
});

export interface MenuSubContentProps extends PopupProps {
  /** The side of the row it opens on, as long as there is room. @default "inline-end" */
  side?: PopupProps["side"];
  /** Which edge of the row it lines up with. @default "start" */
  align?: PopupProps["align"];
  /** How far it is from the row, in px. @default 14 */
  sideOffset?: PopupProps["sideOffset"];
  /** How far it is moved along the row's edge, in px. @default -10 */
  alignOffset?: PopupProps["alignOffset"];
}
export const MenuSubContent = forwardRef<HTMLDivElement, MenuSubContentProps>(function MenuSubContent(
  // Past the padding of the outer menu, and up by its own: the first row is level with the row that opened it.
  { sideOffset = 14, alignOffset = -10, ...props },
  ref,
) {
  return <MenuPopup {...props} ref={ref} sideOffset={sideOffset} alignOffset={alignOffset} />;
});
