"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { useDirection } from "@base-ui/react/direction-provider";
import { Drawer } from "@base-ui/react/drawer";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { sidebar, type SidebarSlot, type SidebarVariants } from "../../generated/recipes/sidebar.ts";
import { useAmbientGlass } from "../../glass/ambience.tsx";
import { ChevronDownIcon, SidebarIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { buttonProps } from "../../utils/button-props.ts";
import { cx } from "../../utils/class-name.ts";
import { LayerProvider, useLayer } from "../../utils/layers.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import type { RenderProps } from "../../utils/types.ts";
import { useReturnFocus } from "../../utils/use-return-focus.ts";
import { useSoftEdges } from "../../utils/use-soft-edges.ts";
import { LENS, useTravellingMark } from "../../utils/use-travelling-mark.ts";
import { useVeil } from "../../utils/use-veil.ts";
import { warnOnce } from "../../utils/warn.ts";
import { useNarrow } from "./use-narrow.ts";

interface Shared {
  classes: Record<SidebarSlot, string>;
  side: "start" | "end";
  /** There is no room beside the page, so it lies over it. */
  narrow: boolean;
  /** The server does not know about the room. There CSS sees to what depends on it. */
  unsure: boolean;
  /** Whether it can be seen now, beside the page or over it. */
  shown: boolean;
  show(shown: boolean, event: Event): void;
  value: string | null;
  choose(value: string, event: Event): void;
  /** Said by a trigger that is about to go. */
  leaves(trigger: Element): void;
  id: string;
}

const SharedContext = createContext<Shared>({
  classes: sidebar(),
  side: "start",
  narrow: false,
  unsure: false,
  shown: true,
  show() {},
  value: null,
  choose() {},
  leaves() {},
  id: "",
});
/** What is in the pane itself. */
const InsideContext = createContext(false);
/** An item is one of a list in a group, and stands by itself elsewhere, as in the footer. */
const ListContext = createContext(false);

export interface SidebarRootProps extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue">, SidebarVariants {
  /** Whether it stands beside the page. */
  open?: boolean | undefined;
  /** @default true */
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean, details: { event: Event }) => void) | undefined;
  /**
   * The item of the page that is shown. `null` when the page belongs to none of them. From over a narrow page the sidebar
   * goes when this becomes another one, but not when it was `null` before.
   */
  value?: string | null | undefined;
  /** The item that is chosen at first. */
  defaultValue?: string | undefined;
  /** Called when another item is pressed. */
  onValueChange?: ((value: string, details: { event: Event }) => void) | undefined;
  /** Beside which edge of the page it stands. @default "start" */
  side?: SidebarVariants["side"];
  /** `floating` is a pane with a gap all round, `docked` fills the side from edge to edge. @default "floating" */
  variant?: SidebarVariants["variant"];
  /**
   * `fixed` stands in the window, and lies over the page where that is narrower than 768px. `absolute` stands in
   * the nearest element with a position, for an app in a frame.
   * @default "fixed"
   */
  position?: SidebarVariants["position"];
  /** The colour of the chosen item: `brand`, or black and white like the others. @default "brand" */
  tone?: SidebarVariants["tone"];
}

const TRIGGER = "data-sidebar-trigger";
const ITEM = "data-sidebar-item";

/** How whoever has the focus came to have it. */
type Way = "key" | "pointer";
const wayOf = (focused: Element): Way => (focused.matches(":focus-visible") ? "key" : "pointer");

/**
 * Goes around the sidebar and the page, and holds the state. The page lies under the pane from edge to edge.
 * `--mulbit-sidebar-space` is the width to keep clear of: `<main style={{ paddingInlineStart: "var(--mulbit-sidebar-space)" }}>`.
 * It is 0 while the sidebar is closed or lies over a narrow page. The notch of a phone on that side is in it.
 */
export const SidebarRoot = forwardRef<HTMLDivElement, SidebarRootProps>(function SidebarRoot(
  { open, defaultOpen = true, onOpenChange, value, defaultValue = null, onValueChange, className, children, ...props },
  ref,
) {
  const [variants, rest] = sidebar.split(props);
  const { side = "start", variant, position = "fixed", tone } = variants;
  const classes = useMemo(() => sidebar({ side, variant, position, tone }), [side, variant, position, tone]);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  /** Set when whoever has the focus may go. */
  const handing = useRef<Way | null>(null);
  const crossing = useRef(false);
  const room = useNarrow(() => {
    // On the other side of that width the pane is a new one.
    const page = root.current?.ownerDocument;
    const focused = page?.activeElement;
    if (!focused || !page?.getElementById(id)?.contains(focused)) return;
    handing.current = wayOf(focused);
    crossing.current = true;
  });
  const narrow = room === true && position === "fixed";
  const unsure = room === undefined && position === "fixed";

  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const beside = open ?? ownOpen;
  // Over the page it is something one opens for a moment, so it starts closed there and is a state of its own.
  const [over, setOver] = useState(false);
  const shown = narrow ? over : beside;
  if (!narrow && over) setOver(false);

  const [ownValue, setOwnValue] = useState<string | null>(defaultValue);
  const current = value === undefined ? ownValue : value;
  // Another page has come, also by the way back of the browser. The reader wants to see it. Not while the press that opens the
  // drawer changes the page too, nor where no page was known until now.
  const [last, setLast] = useState({ page: current, over });
  if (last.page !== current || last.over !== over) {
    setLast({ page: current, over });
    if (last.over && last.page !== null && last.page !== current) setOver(false);
  }

  const show = (next: boolean, event: Event) => {
    if (next === shown) return;
    handing.current = "detail" in event && event.detail === 0 ? "key" : "pointer";
    if (narrow) return setOver(next);
    if (open === undefined) setOwnOpen(next);
    onOpenChange?.(next, { event });
  };
  const choose = (next: string, event: Event) => {
    if (next !== current) {
      if (value === undefined) setOwnValue(next);
      onValueChange?.(next, { event });
    }
    if (narrow) setOver(false);
  };

  const leaves = useCallback((trigger: Element) => {
    if (trigger === trigger.ownerDocument.activeElement) handing.current = wayOf(trigger);
  }, []);
  // The button that was pressed goes with the sidebar, or gives way to the one in it. The other one takes the focus.
  // It does so too when the page closes the sidebar over something in it that has the focus.
  useEffect(() => {
    const page = root.current;
    const focused = page?.ownerDocument.activeElement;
    const pane = page?.ownerDocument.getElementById(id);
    const way = handing.current ?? (!shown && focused && pane?.contains(focused) ? wayOf(focused) : null);
    const crossed = crossing.current;
    handing.current = null;
    crossing.current = false;
    // Over the page the dialog sees to it.
    if (!page || !way || (narrow && !crossed)) return;
    const can = (node: Element) => node.isConnected && (shown ? node.getAttribute(TRIGGER) !== "spare" : !pane?.contains(node));
    if (focused && focused !== page.ownerDocument.body && can(focused)) return;
    Array.from(page.querySelectorAll<HTMLElement>(`[${TRIGGER}]`)).find(can)?.focus({ preventScroll: true, focusVisible: way === "key" } as FocusOptions);
  }, [shown, narrow, id]);

  return (
    <SharedContext.Provider value={{ classes, side, narrow, unsure, shown, show, value: current, choose, leaves, id }}>
      <div {...rest} ref={useMergedRefs(root, ref)} className={cx(classes.root, className)} data-sidebar={side} data-open={beside ? "" : undefined}>
        {children}
      </div>
    </SharedContext.Provider>
  );
});

export interface SidebarContentProps extends RenderProps<"nav"> {}

/**
 * The pane, with everything in it. It is the navigation of the page, so give it an `aria-label` that tells what it
 * moves between. On a narrow page it opens as a dialog that can be swiped away.
 */
export const SidebarContent = forwardRef<HTMLElement, SidebarContentProps>(function SidebarContent(
  { render, className, style, children, ...props },
  ref,
) {
  const { classes, side, narrow, unsure, shown, show, id } = useContext(SharedContext);
  const { className: glass, layers } = useAmbientGlass({ material: "thick", elevation: "bar" });
  const theme = useScopedTheme();
  const returnFocus = useReturnFocus(false);
  const fromLeft = (side === "start") === (useDirection() === "ltr");
  const name = { "aria-label": props["aria-label"], "aria-labelledby": props["aria-labelledby"] };
  if (!name["aria-label"] && !name["aria-labelledby"]) warnOnce("Sidebar: give `Sidebar.Content` an `aria-label`.");
  const look = { id, className: cx(glass, classes.content, className), style };

  const element = useRender({
    defaultTagName: "nav",
    render,
    ref,
    props: narrow
      ? { ...props, style: { display: "contents" }, children }
      : { ...props, ...look, "data-open": shown ? "" : undefined, "data-unsure": unsure ? "" : undefined, children: <>{layers}{children}</> },
  });
  const { layer, isKept } = useLayer();
  const veil = useVeil();
  const inside = <InsideContext.Provider value>{element}</InsideContext.Provider>;
  if (!narrow) return inside;
  return (
    <Drawer.Root open={shown} onOpenChange={(open, details) => void (isKept(open, details) || show(open, details.event))} swipeDirection={fromLeft ? "left" : "right"}>
      <Drawer.Portal {...theme}>
        <Drawer.Backdrop ref={veil} className={classes.backdrop} />
        <Drawer.Viewport className={classes.viewport}>
          <Drawer.Popup {...name} {...look} ref={returnFocus}>
            {layers}
            <LayerProvider value={layer}>{inside}</LayerProvider>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
});

export interface SidebarHeaderProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  title?: ReactNode;
}
/** Stays at the top: a title, and after it buttons such as a `<Sidebar.Trigger>`. */
export const SidebarHeader = forwardRef<HTMLDivElement, SidebarHeaderProps>(function SidebarHeader(
  { title, className, children, ...props },
  ref,
) {
  const { classes } = useContext(SharedContext);
  return (
    <div {...props} ref={ref} className={cx(classes.header, className)}>
      {title !== undefined && title !== null && <p className={classes.title}>{title}</p>}
      {children}
    </div>
  );
});

export interface SidebarBodyProps extends ComponentPropsWithoutRef<"div"> {}
/** The groups. It scrolls by itself when they are too many. */
export const SidebarBody = forwardRef<HTMLDivElement, SidebarBodyProps>(function SidebarBody({ className, children, ...props }, ref) {
  const { classes } = useContext(SharedContext);
  const mark = useTravellingMark({ axis: "y", chosen: `[${ITEM}][aria-current=page]`, items: `[${ITEM}]` });
  return (
    <div {...props} ref={useMergedRefs<HTMLDivElement>(ref, useSoftEdges(), mark)} className={cx(classes.body, className)}>
      {children}
      {/* At rest the chosen item has the look of the mark itself. These are what goes from one to the other. */}
      <span className={classes.drop} aria-hidden />
      <span className={classes.lens} {...{ [LENS]: "" }} aria-hidden />
    </div>
  );
});

export interface SidebarFooterProps extends ComponentPropsWithoutRef<"div"> {}
/** Stays at the bottom, such as for the reader's account. */
export const SidebarFooter = forwardRef<HTMLDivElement, SidebarFooterProps>(function SidebarFooter({ className, ...props }, ref) {
  const { classes } = useContext(SharedContext);
  return <div {...props} ref={ref} className={cx(classes.footer, className)} />;
});

export interface SidebarGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /** What the items have in common. The main group mostly has none. */
  label?: ReactNode;
  /** The label becomes a button that folds the items away. @default false */
  collapsible?: boolean | undefined;
  open?: boolean | undefined;
  /** @default true */
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean, details: Collapsible.Root.ChangeEventDetails) => void) | undefined;
}

/** A list of items. */
export const SidebarGroup = forwardRef<HTMLDivElement, SidebarGroupProps>(function SidebarGroup(
  { label, collapsible = false, open, defaultOpen = true, onOpenChange, className, children, ...props },
  ref,
) {
  const { classes } = useContext(SharedContext);
  const id = useId();
  const list = (
    <ul className={classes.list} aria-labelledby={label ? id : undefined}>
      <ListContext.Provider value>{children}</ListContext.Provider>
    </ul>
  );
  if (!collapsible || !label) {
    return (
      <div {...props} ref={ref} className={cx(classes.group, className)}>
        {label && (
          <div id={id} className={classes.groupLabel}>
            <span className={classes.label}>{label}</span>
          </div>
        )}
        {list}
      </div>
    );
  }
  return (
    <Collapsible.Root {...props} ref={ref} className={cx(classes.group, className)} open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Collapsible.Trigger id={id} className={classes.groupLabel}>
        <span className={classes.label}>{label}</span>
        <span className={classes.chevron} aria-hidden>
          <ChevronDownIcon />
        </span>
      </Collapsible.Trigger>
      <Collapsible.Panel className={classes.panel}>{list}</Collapsible.Panel>
    </Collapsible.Root>
  );
});

export interface SidebarItemProps extends Omit<RenderProps<"button">, "value"> {
  value: string;
  icon?: ReactNode;
  /** Takes the place of `icon` while the item is chosen, such as its filled version. */
  activeIcon?: ReactNode;
  /** At the end of the row: a count, or a `<NotificationBadge>`. On an icon alone it is on the corner, where only the badge has room. */
  suffix?: ReactNode;
  /** The label. Without one the icon stands in the middle, for a narrow rail, and the item needs an `aria-label`. */
  children?: ReactNode;
}

/** A button, or a link with `render={<a href="/photos" />}`. */
export const SidebarItem = forwardRef<HTMLButtonElement, SidebarItemProps>(function SidebarItem(
  { value, icon, activeIcon, suffix, render, className, children, onClick, ...props },
  ref,
) {
  const { classes, value: current, choose } = useContext(SharedContext);
  const chosen = current === value;
  const picture = chosen && activeIcon ? activeIcon : icon;
  const labelled = children !== undefined && children !== null && children !== false;
  if (!labelled && !props["aria-label"] && !props["aria-labelledby"]) warnOnce("Sidebar.Item: an item with only an icon needs an `aria-label`.");
  const row = useRender({
    defaultTagName: "button",
    render,
    ref,
    props: {
      ...buttonProps(
        {
          ...props,
          onClick(event) {
            onClick?.(event);
            // A link that is opened in another tab leaves this one where it is.
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            choose(value, event.nativeEvent);
          },
        },
        { render },
      ),
      "aria-current": chosen ? "page" : undefined,
      [ITEM]: "",
      "data-icon-only": labelled ? undefined : "",
      className: cx(classes.item, className),
      children: (
        <>
          {picture && (
            <span className={classes.icon} aria-hidden>
              {picture}
            </span>
          )}
          {labelled && <span className={classes.label}>{children}</span>}
          {suffix !== undefined && suffix !== null && <span className={classes.suffix}>{suffix}</span>}
        </>
      ),
    },
  });
  return useContext(ListContext) ? <li>{row}</li> : row;
});

export interface SidebarTriggerProps extends RenderProps<"button"> {
  /**
   * Leaves it out while the sidebar is open. For the one on the page, when there is another in the header of the
   * sidebar: they take turns, and the focus goes from one to the other.
   * @default false
   */
  hideWhenOpen?: boolean | undefined;
}

/**
 * Opens and closes the sidebar. It may be in it, or anywhere in `Sidebar.Root`: on a page with a top bar it is
 * `<Sidebar.Trigger render={<TopNavigation.IconButton icon={…} />} />`. Its name comes from the labels.
 */
export const SidebarTrigger = forwardRef<HTMLButtonElement, SidebarTriggerProps>(function SidebarTrigger(
  { hideWhenOpen = false, render, className, children, onClick, ...props },
  ref,
) {
  const { classes, narrow, unsure, shown, show, leaves, id } = useContext(SharedContext);
  const inside = useContext(InsideContext);
  const own = useRef<HTMLElement>(null);
  const going = useCallback(
    (node: HTMLElement | null) => {
      if (!node && own.current) leaves(own.current);
      own.current = node;
    },
    [leaves],
  );
  // Over a narrow page there is a veil between the two, and the focus comes back to this one.
  const spare = hideWhenOpen && shown && !narrow && !inside;
  const labels = useLabels();
  const element = useRender({
    defaultTagName: "button",
    render,
    ref: useMergedRefs<HTMLElement>(ref, going),
    props: {
      "aria-label": labels.sidebar,
      ...buttonProps(
        {
          ...props,
          onClick(event) {
            onClick?.(event);
            if (!event.defaultPrevented) show(!shown, event.nativeEvent);
          },
        },
        { render },
      ),
      "aria-expanded": shown,
      "aria-controls": shown ? id : undefined,
      [TRIGGER]: spare ? "spare" : "",
      ...(render ? { className } : { className: cx(classes.trigger, className), children: children ?? <SidebarIcon /> }),
    },
  });
  return spare && !unsure ? null : element;
});

export interface SidebarBleedProps extends ComponentPropsWithoutRef<"div"> {}

/**
 * Around a picture at the edge of the page: lets it go on under the sidebar, mirrored at its edge and more and more
 * blurred, while all of the picture itself stays in sight. Only for pictures and colours. What is to be read or
 * pressed stands beside it, over the picture.
 */
export const SidebarBleed = forwardRef<HTMLDivElement, SidebarBleedProps>(function SidebarBleed({ className, children, ...props }, ref) {
  const { classes } = useContext(SharedContext);
  return (
    <div {...props} ref={ref} className={cx(classes.bleed, className)}>
      {(["none", "some", "more"] as const).map((blur) => (
        <div key={blur} className={classes.copy} data-blur={blur} aria-hidden>
          <div>{children}</div>
        </div>
      ))}
      {children}
    </div>
  );
});
