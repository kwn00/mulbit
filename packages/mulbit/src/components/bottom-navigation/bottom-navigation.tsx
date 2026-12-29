"use client";

import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  bottomNavigation,
  type BottomNavigationSlot,
  type BottomNavigationVariants,
} from "../../generated/recipes/bottom-navigation.ts";
import { sizes } from "../../glass/together.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { SearchIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { buttonProps } from "../../utils/button-props.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import type { RenderProps } from "../../utils/types.ts";
import { warnOnce } from "../../utils/warn.ts";
import { LENS, useTravellingMark } from "../../utils/use-travelling-mark.ts";
import { ScrollEdge } from "../scroll-edge/scroll-edge.tsx";
import { SearchField, type SearchFieldProps } from "../search-field/search-field.tsx";
import { useMinimizing } from "./use-minimizing.ts";

const useIsoLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

type Close = (event: Event) => void;

interface Dock {
  classes: Record<BottomNavigationSlot, string>;
  value: string | null;
  choose(value: string, event: Event): void;
  /** The dock is drawn in to one item. */
  small: boolean;
  /** Brings the whole dock back. */
  widen: Close;
  /** The search tells that it is open, and how to close it. */
  setSearch(close: Close | null): void;
}
const DockContext = createContext<Dock>({
  classes: bottomNavigation(),
  value: null,
  choose() {},
  small: false,
  widen() {},
  setSearch() {},
});

export interface BottomNavigationRootProps
  extends Omit<ComponentPropsWithoutRef<"nav">, "defaultValue">,
    BottomNavigationVariants {
  /** The item of the page that is shown. `null` when the page belongs to none of them. */
  value?: string | null | undefined;
  /** The item that is chosen at first. */
  defaultValue?: string | undefined;
  /** Called when another item is pressed. A press on the chosen one reaches only its own `onClick`. */
  onValueChange?: ((value: string, details: { event: Event }) => void) | undefined;
  /** The colour of the chosen item: `brand`, or black and white like the others. @default "brand" */
  tone?: BottomNavigationVariants["tone"];
  /** At the end, apart from the dock: a `<BottomNavigation.Search>` or a `<BottomNavigation.IconButton>`. */
  trailing?: ReactNode;
  /**
   * On a pane of its own over the dock, such as what is playing. When the dock is drawn in to one item it moves in
   * between that and what is at the end. Given as a function it can show less then: only there it is `minimized`.
   */
  accessory?: ReactNode | ((state: { minimized: boolean }) => ReactNode);
  /**
   * Makes room while one scrolls down, in the way `minimizeMode` says. All of it comes back on the way up, at the top of
   * the page, with the focus of the keyboard, and on a press: on the item that is left, or with `scale` on another one.
   * @default false
   */
  minimizeOnScroll?: boolean | undefined;
  /**
   * What minimized means: `collapse` leaves only the chosen item, as a round button. `scale` keeps all of the bar as it
   * is and makes it a size smaller, and every item can still be pressed.
   * @default "collapse"
   */
  minimizeMode?: "collapse" | "scale" | undefined;
  /** What scrolls under the bar, when the bar is not in it. @default the nearest element around it that scrolls */
  scroller?: RefObject<Element | null> | undefined;
  /**
   * Dissolves what passes beneath, more and more towards the edge of the screen: into `bg.layer-default`, or the
   * colour you set as `--mulbit-scroll-edge`. By default a `fixed` bar has it and a `static` one does not.
   */
  scrollEdge?: boolean | undefined;
  /** Whether it is minimized, if you decide that yourself. */
  minimized?: boolean | undefined;
  /** @default false */
  defaultMinimized?: boolean | undefined;
  onMinimizedChange?: ((minimized: boolean, details: { event: Event }) => void) | undefined;
}

/** Drawn in, or on its way out of that: there is only the page beside its pane, which comes first in it. */
const isDrawnIn = (dock: HTMLElement) => dock.hasAttribute("data-small") || dock.firstElementChild!.clientWidth < dock.clientWidth - 8;

const filled = (node: unknown) => node !== undefined && node !== null && node !== false;

/** The pane is only there with something on it, so it is a component of its own. */
function Accessory({ className, children }: { className: string; children: ReactNode }) {
  const pane = useGlass({ material: "regular", elevation: "bar", interactive: true });
  return (
    <div ref={pane.ref} className={cx(pane.className, className)}>
      {children}
    </div>
  );
}

/**
 * Three to five items, the roots of an app. Give it an `aria-label` that tells what it moves between.
 * The page needs room at its end: `padding-bottom: calc(12px + max(12px, env(safe-area-inset-bottom)) + var(--mulbit-dock-space, 0px))`.
 * What scrolls in the page by itself needs that as its `scroll-padding-bottom` too, for the keyboard. The page has it.
 */
export const BottomNavigationRoot = forwardRef<HTMLElement, BottomNavigationRootProps>(function BottomNavigationRoot(
  {
    value,
    defaultValue = null,
    onValueChange,
    trailing,
    accessory,
    minimizeOnScroll = false,
    minimizeMode = "collapse",
    scroller,
    scrollEdge,
    minimized,
    defaultMinimized = false,
    onMinimizedChange,
    className,
    children,
    ...props
  },
  ref,
) {
  const [variants, rest] = bottomNavigation.split(props);
  const classes = bottomNavigation(variants);
  const pane = useGlass({ material: "regular", elevation: "bar", interactive: true });
  // Drawn in, there is nowhere to drag the mark to.
  const mark = useTravellingMark({ chosen: "[aria-current=page]", items: ":not([data-small]) > [data-dock-item]", gone: isDrawnIn });
  const root = useRef<HTMLElement>(null);
  const dock = useRef<HTMLDivElement>(null);

  const [own, setOwn] = useState<string | null>(defaultValue);
  const current = value === undefined ? own : value;
  const [ownMinimized, setOwnMinimized] = useState(defaultMinimized);
  const asked = minimized ?? ownMinimized;
  const [closeSearch, setCloseSearch] = useState<Close | null>(null);
  const searching = closeSearch !== null;
  // The search needs all of the row, and draws the dock in to one item in either way.
  const scaled = asked && minimizeMode === "scale" && !searching;
  const drawnIn = asked && !scaled && !searching;
  const small = drawnIn || searching;

  const minimize = (next: boolean, event: Event) => {
    if (next === asked) return;
    if (minimized === undefined) setOwnMinimized(next);
    onMinimizedChange?.(next, { event });
  };
  const choose = (next: string, event: Event) => {
    if (next === current) return;
    if (value === undefined) setOwn(next);
    onValueChange?.(next, { event });
    // Another page begins with all of the bar.
    if (scaled) minimize(false, event);
  };
  useMinimizing(minimizeOnScroll && !searching, root, scroller, asked, minimize);

  // The item that stays is the chosen one, or else the first that can be pressed: it is what brings the others back.
  useIsoLayoutEffect(() => {
    const items = Array.from(dock.current?.querySelectorAll<HTMLElement>("[data-dock-item]") ?? []);
    const stays = items.find((item) => item.matches("[aria-current=page]")) ?? items.find((item) => !item.matches("[data-disabled]")) ?? items[0];
    for (const item of items) item.toggleAttribute("data-stays", item === stays);
  }, [current, children]);

  // One that the page does not show, as on a wide screen, takes nothing of the bottom of it. CSS cannot ask for that.
  useIsoLayoutEffect(() => {
    const node = root.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const tell = (gone: boolean) => void node.toggleAttribute("data-gone", gone);
    const look = () => {
      const gone = !node.offsetWidth;
      return () => tell(gone);
    };
    look()();
    const stop = sizes.observe(node, look);
    return () => {
      stop();
      // React also hides what it means to show again later, such as behind a `Suspense`.
      tell(true);
    };
  }, []);

  const context: Dock = {
    classes,
    value: current,
    choose,
    small,
    widen: (event) => (closeSearch ? closeSearch(event) : minimize(false, event)),
    setSearch: useMemo(() => (close: Close | null) => setCloseSearch(() => close), []),
  };
  const raised = filled(accessory);
  return (
    <DockContext.Provider value={context}>
      <nav
        {...rest}
        ref={useMergedRefs(root, ref)}
        className={cx(classes.root, className)}
        // The dock, the accessory and the search are one thing, and are never half dark and half light.
        data-mulbit-together=""
        data-minimized={drawnIn ? "" : undefined}
        data-searching={searching ? "" : undefined}
      >
        {(scrollEdge ?? (variants.position ?? bottomNavigation.defaults.position) === "fixed") && (
          <ScrollEdge side="bottom" scroller={scroller} className={classes.edge} />
        )}
        <div
          className={classes.row}
          data-spread={raised || filled(trailing) ? "" : undefined}
          data-raised={raised ? "" : undefined}
          data-scaled={scaled ? "" : undefined}
        >
          {raised && (
            <Accessory className={classes.accessory}>
              {typeof accessory === "function" ? accessory({ minimized: drawnIn }) : accessory}
            </Accessory>
          )}
          <div
            ref={useMergedRefs<HTMLDivElement>(dock, mark)}
            className={classes.dock}
            data-marked=""
            data-small={small ? "" : undefined}
            // An item that the keyboard goes to has to be seen, and in its full size. The search is not left that way.
            onFocus={(event) => {
              if ((drawnIn || scaled) && event.target.matches(`:focus-visible${scaled ? "" : ":not([data-stays])"}`)) minimize(false, event.nativeEvent);
            }}
          >
            <span ref={pane.ref} className={cx(pane.className, classes.pane)} data-mulbit-layer="" aria-hidden />
            <span className={classes.indicator} aria-hidden />
            {children}
            <span className={classes.lens} {...{ [LENS]: "" }} aria-hidden />
          </div>
          {filled(trailing) && (
            <div className={classes.trailing} data-trailing="">
              {trailing}
            </div>
          )}
        </div>
      </nav>
    </DockContext.Provider>
  );
});

export interface BottomNavigationItemProps extends Omit<RenderProps<"button">, "value"> {
  value: string;
  icon: ReactNode;
  /** Takes the place of `icon` while the item is chosen, such as its filled version. */
  activeIcon?: ReactNode;
  /** On the corner of the icon, such as `<NotificationBadge count={3} />`. */
  badge?: ReactNode;
  /** The label: one short word. */
  children: ReactNode;
}

/**
 * A button, or a link with `render={<a href="/home" />}`. When it is all that is left of the bar, a press brings the
 * others back and does nothing else.
 */
export const BottomNavigationItem = forwardRef<HTMLButtonElement, BottomNavigationItemProps>(function BottomNavigationItem(
  { value, icon, activeIcon, badge, render, className, children, onClick, ...props },
  ref,
) {
  const { classes, value: current, choose, small, widen } = useContext(DockContext);
  const chosen = current === value;
  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: {
      ...buttonProps(
        {
          ...props,
          onClick(event) {
            if (small && event.currentTarget.hasAttribute("data-stays")) {
              event.preventDefault();
              return widen(event.nativeEvent);
            }
            onClick?.(event);
            // A link that is opened in another tab leaves this one where it is.
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            choose(value, event.nativeEvent);
          },
        },
        { render },
      ),
      "aria-current": chosen ? "page" : undefined,
      "data-dock-item": "",
      "data-stays": chosen ? "" : undefined,
      className: cx(classes.item, className),
      children: (
        <>
          <span className={classes.icon}>
            <span className={classes.glyph} data-off={activeIcon && chosen ? "" : undefined} aria-hidden>
              {icon}
            </span>
            {activeIcon && (
              <span className={classes.glyph} data-off={chosen ? undefined : ""} aria-hidden>
                {activeIcon}
              </span>
            )}
          </span>
          <span className={classes.label}>{children}</span>
          {badge && <> {<span className={classes.badge}>{badge}</span>}</>}
        </>
      ),
    },
  });
});

export interface BottomNavigationIconButtonProps extends Omit<RenderProps<"button">, "children"> {
  icon: ReactNode;
  "aria-label"?: string | undefined;
}

/** A round button of its own glass, as high as the dock, for `trailing`. It needs an `aria-label`. */
export const BottomNavigationIconButton = forwardRef<HTMLButtonElement, BottomNavigationIconButtonProps>(
  function BottomNavigationIconButton({ icon, render, className, ...props }, ref) {
    const { classes } = useContext(DockContext);
    const pane = useGlass({ material: "regular", elevation: "bar", interactive: true, disabled: props.disabled });
    if (!props["aria-label"] && !props["aria-labelledby"]) {
      warnOnce("BottomNavigation.IconButton: a button with only an icon needs an `aria-label`.");
    }
    return useRender({
      defaultTagName: "button",
      render,
      ref: useMergedRefs<HTMLElement>(ref, pane.ref),
      props: {
        ...buttonProps(props, { render }),
        className: cx(pane.className, classes.iconButton, className),
        children: (
          <span className={classes.glyph} aria-hidden>
            {icon}
          </span>
        ),
      },
    });
  },
);

export interface BottomNavigationSearchProps
  extends Omit<SearchFieldProps, "variant" | "size" | "classNames" | "label" | "description" | "errorMessage"> {
  /** On the round button. @default a magnifier */
  icon?: ReactNode;
  open?: boolean | undefined;
  /** @default false */
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean, details: { event: Event }) => void) | undefined;
}

/**
 * The search, for `trailing`: a round button that opens into a field, while the dock is drawn in to a button
 * that leads back. Escape in the empty field leads back as well. What was typed is gone then, unless
 * you hold it with `value`. It is called "검색" without an `aria-label`. The ref is that of the field.
 */
export const BottomNavigationSearch = forwardRef<HTMLInputElement, BottomNavigationSearchProps>(
  function BottomNavigationSearch({ icon = <SearchIcon />, open, defaultOpen = false, onOpenChange, onKeyDown, className, style, ...props }, ref) {
    const { classes, setSearch } = useContext(DockContext);
    const labels = useLabels();
    const name = props["aria-label"] ?? labels.search;
    const [own, setOwn] = useState(defaultOpen);
    const shown = open ?? own;
    const field = useRef<HTMLInputElement>(null);
    const box = useRef<HTMLDivElement>(null);
    const pane = useGlass({ material: "regular", elevation: "bar", interactive: !shown, disabled: props.disabled });
    const turn = (next: boolean, event: Event) => {
      if (open === undefined) setOwn(next);
      onOpenChange?.(next, { event });
    };

    const merged = useMergedRefs(field, ref);
    const outer = useMergedRefs<HTMLDivElement>(box, pane.ref);
    const latest = useRef(turn);
    const before = useRef(shown);
    useIsoLayoutEffect(() => void (latest.current = turn));
    useIsoLayoutEffect(() => {
      if (!shown) return;
      setSearch((event) => latest.current(false, event));
      return () => setSearch(null);
    }, [shown, setSearch]);
    // At once and not a frame later: a phone shows its keyboard only during the press.
    useIsoLayoutEffect(() => {
      if (before.current === shown) return;
      before.current = shown;
      if (shown) field.current?.focus({ preventScroll: true });
      // The field had it, and is gone.
      else if (document.activeElement === document.body) box.current?.querySelector("button")?.focus({ preventScroll: true });
    }, [shown]);

    return (
      <div
        ref={outer}
        role={shown ? "search" : undefined}
        className={cx(pane.className, classes.search, className)}
        style={style}
        data-open={shown ? "" : undefined}
        data-disabled={props.disabled ? "" : undefined}
      >
        {shown ? (
          <SearchField
            aria-label={name}
            prefixIcon={icon}
            {...props}
            ref={merged}
            className={classes.searchField}
            onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
              onKeyDown?.(event);
              if (event.defaultPrevented || event.key !== "Escape" || event.currentTarget.value !== "" || event.nativeEvent.isComposing) return;
              event.preventDefault();
              turn(false, event.nativeEvent);
            }}
          />
        ) : (
          <button
            type="button"
            className={classes.searchButton}
            aria-label={name}
            aria-expanded={false}
            disabled={props.disabled}
            onClick={(event) => turn(true, event.nativeEvent)}
          >
            <span className={classes.glyph} aria-hidden>
              {icon}
            </span>
          </button>
        )}
      </div>
    );
  },
);
