"use client";

import { Drawer } from "@base-ui/react/drawer";
import {
  type ComponentPropsWithoutRef,
  createContext,
  type CSSProperties,
  forwardRef,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { bottomSheet } from "../../generated/recipes/bottom-sheet.ts";
import { type GlassMaterial, useGlass } from "../../glass/use-glass.ts";
import { CloseIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { detailsOf } from "../../utils/event-details.ts";
import { LayerProvider, useLayer } from "../../utils/layers.ts";
import { Named } from "../../utils/named.ts";
import { useAttached, useMergedRefs } from "../../utils/refs.ts";
import { useReturnFocus } from "../../utils/use-return-focus.ts";
import { useSoftEdges } from "../../utils/use-soft-edges.ts";
import { useVeil } from "../../utils/use-veil.ts";
import { useFooterSpace } from "./use-footer-space.ts";

type SnapPoint = Drawer.Root.SnapPoint;
type SnapDetails = Drawer.Root.SnapPointChangeEventDetails;

interface Snapping {
  points: readonly SnapPoint[];
  /** Where it really rests for each of them. */
  rests: SnapPoint[];
  active: SnapPoint | null;
  change: (point: SnapPoint | null, details: SnapDetails) => void;
}
const SnappingContext = createContext<Snapping | null>(null);
/** Whether the page behind can still be used, so that nothing may lie over it. */
const ModelessContext = createContext(false);

/** A part of the screen is a part of one that is at least this high, in px with letters of 16px. */
const LEAST = 600;
/** That makes no part more of the screen than this. A greater one stays what it is, so that as much of the page stays in sight as was asked for. */
const MOST = 0.8;
const onResize = (tell: () => void) => {
  addEventListener("resize", tell);
  return () => removeEventListener("resize", tell);
};
/** How many times the height of the screen the one is from which parts of it are taken. */
function tooLow(): number {
  const least = LEAST * Math.max(1, (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16);
  return Math.max(1, least / innerHeight);
}

export interface BottomSheetRootProps<Payload = unknown> extends Omit<Drawer.Root.Props<Payload>, "swipeDirection" | "snapToSequentialPoints"> {
  /**
   * The heights it can rest at, from low to high: parts of the screen (`0.5`), or a length in px or rem
   * (`"320px"`). It opens at the first. Left out, it is as high as what is in it. On a screen lower than 600px, as of a
   * phone on its side, a part is that of 600px, or there would be no room between the title and the buttons. That raises
   * none of them above four fifths of the screen.
   */
  snapPoints?: SnapPoint[] | undefined;
}

/**
 * Holds the state. The sheet closes by swiping it down, pressing beside it, Escape and its close button.
 * To turn one of them down, call `details.cancel()` in `onOpenChange`, depending on `details.reason`.
 */
export function BottomSheetRoot<Payload = unknown>({
  snapPoints,
  snapPoint,
  defaultSnapPoint,
  onSnapPointChange,
  onOpenChange,
  onOpenChangeComplete,
  ...props
}: BottomSheetRootProps<Payload>) {
  const { layer, isKept } = useLayer();
  const first = defaultSnapPoint ?? snapPoints?.[0] ?? null;
  const [own, setOwn] = useState<SnapPoint | null>(first);
  const closing = useRef(false);
  const times = useSyncExternalStore(onResize, () => (snapPoints ? tooLow() : 1), () => 1);
  const rest = (point: SnapPoint): SnapPoint => (typeof point === "number" && point < 1 ? Math.max(point, Math.min(point * times, MOST)) : point);
  const active = snapPoint !== undefined ? snapPoint : own !== null && snapPoints?.includes(own) ? own : first;
  const change = (next: SnapPoint | null, details: SnapDetails) => {
    onSnapPointChange?.(next, details);
    // Closing sets it back to the first at once. It keeps the height it has on its way out, or its content would jump.
    if (!details.isCanceled && next !== null && !closing.current) setOwn(next);
    closing.current = false;
  };
  /** The point of the page that rests there. On a low screen two of them can be equally high, and then it stays the same one. */
  const named = (given: SnapPoint | null) => [active, ...(snapPoints ?? [])].find((point) => point !== null && rest(point) === given) ?? given;
  const latest = useRef(change);
  latest.current = change;
  const snapping = useMemo<Snapping | null>(
    () => (snapPoints?.length ? { points: snapPoints, rests: snapPoints.map(rest), active, change: (...given) => latest.current(...given) } : null),
    [snapPoints, active, times],
  );
  return (
    <LayerProvider value={layer}>
      <SnappingContext.Provider value={snapping}>
        <ModelessContext.Provider value={props.modal !== undefined && props.modal !== true}>
          <Drawer.Root<Payload>
            {...props}
            {...(snapping && {
              snapPoints: snapping.rests,
              snapPoint: active === null ? null : rest(active),
              onSnapPointChange: (given: SnapPoint | null, details: SnapDetails) => change(named(given), details),
            })}
            onOpenChange={(open, details) => {
              if (!isKept(open, details)) onOpenChange?.(open, details);
              closing.current = !open && !details.isCanceled;
            }}
            onOpenChangeComplete={(open) => {
              if (!open) setOwn(first);
              onOpenChangeComplete?.(open);
            }}
          />
        </ModelessContext.Provider>
      </SnappingContext.Provider>
    </LayerProvider>
  );
}

export type BottomSheetHandle<Payload = unknown> = Drawer.Handle<Payload>;
/**
 * Joins a `BottomSheet.Root` with triggers that are somewhere else: give both the same `handle`. It also opens
 * and closes the sheet from code. Make it once, outside of the component.
 */
export const createBottomSheetHandle = Drawer.createHandle;

export type BottomSheetTriggerProps<Payload = unknown> = Drawer.Trigger.Props<Payload>;
/** What opens the sheet: `<BottomSheet.Trigger render={<ActionButton />}>`. */
export const BottomSheetTrigger = Drawer.Trigger;

export type BottomSheetCloseProps = Drawer.Close.Props;
/** Closes the sheet when pressed: `<BottomSheet.Close render={<ActionButton size="large" />}>`. */
export const BottomSheetClose = Drawer.Close;

/** The least a pointer has to move for a press on the grabber to have been a drag. */
const DRAG = 6;
/** How long after a release its click can come, in ms. */
const CLICK = 500;

/**
 * The bar at the top. Dragging works on the whole sheet, so without snap points it only shows that it can
 * be done. With them it also does the same for the keyboard and for those who cannot drag.
 */
function Grabber({ className }: { className: string }) {
  const labels = useLabels();
  const snapping = useContext(SnappingContext);
  const pressed = useRef(Number.NEGATIVE_INFINITY);
  if (!snapping || snapping.points.length < 2) return <div className={className} aria-hidden />;
  const { points, active, change } = snapping;
  const last = points.length - 1;
  const at = Math.max(0, active === null ? 0 : points.indexOf(active));
  const go = (index: number, event: Event) => {
    const next = points[Math.min(last, Math.max(0, index))]!;
    if (next !== active) change(next, detailsOf(event));
  };
  const press = (event: Event) => go(at === last ? 0 : at + 1, event);
  return (
    <div
      className={className}
      role="slider"
      tabIndex={0}
      aria-label={labels.resize}
      aria-orientation="vertical"
      aria-valuemin={1}
      aria-valuemax={points.length}
      aria-valuenow={at + 1}
      aria-valuetext={`${at + 1}/${points.length}`}
      onPointerDown={(event) => {
        // A finger is answered by its click alone. If the sheet went off before that, it would land beside it and close it.
        if (event.button !== 0 || event.pointerType === "touch") return;
        const from = event.clientY;
        const page = event.currentTarget.ownerDocument;
        // The swipe takes hold of a mouse, so its release, and the click after it, arrive at the sheet and not here.
        const release = (end: PointerEvent) => {
          if (end.pointerId !== event.pointerId) return;
          page.removeEventListener("pointerup", release);
          page.removeEventListener("pointercancel", release);
          if (end.type !== "pointerup" || Math.abs(end.clientY - from) >= DRAG) return;
          pressed.current = end.timeStamp;
          press(end);
        };
        page.addEventListener("pointerup", release);
        page.addEventListener("pointercancel", release);
      }}
      onClick={(event) => {
        // What is left are those of a finger, and the ones without a pointer, from a screen reader or voice control.
        if (event.timeStamp - pressed.current > CLICK) press(event.nativeEvent);
      }}
      onKeyDown={(event: KeyboardEvent) => {
        const to = { ArrowUp: at + 1, ArrowRight: at + 1, ArrowDown: at - 1, ArrowLeft: at - 1, Home: 0, End: last }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        go(to, event.nativeEvent);
      }}
    />
  );
}

/** A snap point as a CSS length. */
const length = (point: SnapPoint) => (typeof point === "string" ? point : point <= 1 ? `${point * 100}dvh` : `${point}px`);

/** What the styles have to know of the heights: the lowest, and the highest at which there is still page to see above it. */
function heights(points: readonly SnapPoint[]): CSSProperties {
  const partial = points.filter((point) => point !== 1).map(length);
  return {
    "--mulbit-sheet-lowest": `min(${points.map(length).join(", ")})`,
    "--mulbit-sheet-below": partial.length ? `max(${partial.join(", ")})` : "50dvh",
  } as CSSProperties;
}

/**
 * With heights to rest at it stands at the top of the screen until Base UI has measured it. When it is opened it is still
 * out of sight then. One that is there from the start is not: it goes to its place at once, and moves only from then on.
 */
function attachStill(popup: HTMLElement): (() => void) | undefined {
  if (popup.hasAttribute("data-starting-style")) return;
  const end = () => void popup.style.removeProperty("transition");
  popup.style.transition = "none";
  let frame = requestAnimationFrame(() => (frame = requestAnimationFrame(end)));
  return () => {
    cancelAnimationFrame(frame);
    end();
  };
}

export interface BottomSheetContentProps extends Omit<Drawer.Popup.Props, "title"> {
  /** What it is about. Without one the sheet needs an `aria-label`. */
  title?: ReactNode;
  description?: ReactNode;
  /** A round button in the corner that closes the sheet. Screen readers cannot swipe it away. @default true */
  showCloseButton?: boolean | undefined;
  /** @default "thick" */
  material?: GlassMaterial | undefined;
  /** Where the sheet is put. @default document.body */
  container?: Drawer.Portal.Props["container"];
}

export const BottomSheetContent = forwardRef<HTMLDivElement, BottomSheetContentProps>(function BottomSheetContent(
  { title, description, showCloseButton = true, material = "thick", container, className, children, ...props },
  ref,
) {
  const labels = useLabels();
  const snapping = useContext(SnappingContext);
  const modeless = useContext(ModelessContext);
  const classes = bottomSheet({ closable: showCloseButton, snapping: !!snapping, modeless });
  const pane = useGlass({ material, elevation: "floating" });
  const returnFocus = useReturnFocus(props.finalFocus !== undefined);
  const still = useAttached(attachStill);
  const veil = useVeil();
  const inside = (
    <>
      <Grabber className={classes.grabber} />
      {/* Without words it still keeps what follows clear of the button. */}
      {(title || description || showCloseButton) && (
        <div className={classes.header}>
          {title && <Drawer.Title className={classes.title}>{title}</Drawer.Title>}
          {description && <Drawer.Description className={classes.description}>{description}</Drawer.Description>}
        </div>
      )}
      {children}
      {/* Last in the order of focus, first in the corner. */}
      {showCloseButton && (
        <Drawer.Close className={classes.close} aria-label={labels.close}>
          <CloseIcon width="18" height="18" />
        </Drawer.Close>
      )}
    </>
  );
  return (
    // It lifts the sheet over the software keyboard and keeps the field one types in in sight.
    <Drawer.VirtualKeyboardProvider>
      <Drawer.Portal container={container} {...useScopedTheme()}>
        <Named part="BottomSheet" by={title || props["aria-label"] || props["aria-labelledby"]} />
        {!modeless && <Drawer.Backdrop ref={veil} className={classes.backdrop} forceRender />}
        <Drawer.Viewport
          className={classes.viewport}
          style={snapping ? heights(snapping.rests) : undefined}
        >
          <Drawer.Popup
            {...props}
            ref={useMergedRefs<HTMLDivElement>(ref, snapping ? still : pane.ref, returnFocus)}
            className={withClass(cx(!snapping && pane.className, classes.popup), className)}
          >
            {snapping ? (
              <div className={classes.frame}>
                <div className={cx(pane.className, classes.pane)} ref={pane.ref} />
                <div className={cx("mulbit-on-glass", classes.content)}>{inside}</div>
              </div>
            ) : (
              inside
            )}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.VirtualKeyboardProvider>
  );
});

export interface BottomSheetBodyProps extends ComponentPropsWithoutRef<"div"> {}
/** What the sheet is about. It scrolls when it is too long; the sheet follows the finger once it is at its top. */
export const BottomSheetBody = forwardRef<HTMLDivElement, BottomSheetBodyProps>(function BottomSheetBody(
  { className, ...props },
  ref,
) {
  const classes = bottomSheet({ snapping: !!useContext(SnappingContext) });
  return <Drawer.Content {...props} ref={useMergedRefs<HTMLDivElement>(ref, useSoftEdges())} className={cx(classes.body, className)} />;
});

export interface BottomSheetFooterProps extends ComponentPropsWithoutRef<"div"> {}
/** The answers, at most two, in the size `large`. The one that goes on comes last. It stays in sight while the body scrolls. */
export const BottomSheetFooter = forwardRef<HTMLDivElement, BottomSheetFooterProps>(function BottomSheetFooter(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={useMergedRefs<HTMLDivElement>(ref, useFooterSpace())} className={cx(bottomSheet().footer, className)} />;
});
