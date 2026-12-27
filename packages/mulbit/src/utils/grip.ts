import { boxAtRest } from "../glass/at-rest.ts";

/** How far a pointer moves before a press is a drag, in px. */
const SLOP = 4;

export interface Grip {
  /** A press came down. `false` leaves it to the browser, and `press` never makes a drag of it. */
  down(event: PointerEvent): boolean | "press";
  /** It has become a drag, or goes on as one. `from` is where it came down. */
  drag(event: PointerEvent, from: number): void;
  /** It is over. `dragged` tells a drag from a press, `kept` whether the pointer was let go and not taken away. */
  up(dragged: boolean, kept: boolean): void;
}

/**
 * Follows one pointer from the press to its end, wherever it goes on the page, and tells a drag from a press.
 * The page is only listened to while something is held. After a drag no click is made of the press.
 */
export function attachGrip(node: HTMLElement, { down, drag, up }: Grip, along: "clientX" | "clientY" = "clientX"): () => void {
  const page = node.ownerDocument;
  let held: { pointer: number; from: number; dragged: boolean; press: boolean; mouse: boolean } | undefined;

  const end = (kept: boolean) => {
    if (!held) return;
    const { pointer, dragged } = held;
    held = undefined;
    page.removeEventListener("pointermove", onMove);
    page.removeEventListener("pointerup", onUp);
    page.removeEventListener("pointercancel", onCancel);
    if (dragged) {
      if (node.hasPointerCapture?.(pointer)) node.releasePointerCapture(pointer);
      if (kept) {
        const swallow = (event: Event) => {
          if (!event.isTrusted) return;
          event.stopPropagation();
          event.preventDefault();
        };
        page.addEventListener("click", swallow, true);
        setTimeout(() => page.removeEventListener("click", swallow, true));
      }
    }
    up(dragged, kept);
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerId !== held?.pointer) return;
    // It was let go where nobody told, or while another button is still down.
    if (!(event.buttons & 1)) return end(false);
    if (held.press) return;
    if (!held.dragged) {
      if (Math.abs(event[along] - held.from) < SLOP) return;
      held.dragged = true;
      // From here on the page under the pointer hears nothing of it.
      node.setPointerCapture?.(event.pointerId);
    }
    drag(event, held.from);
  };
  // Another finger may come and go meanwhile.
  const onUp = (event: PointerEvent) => event.pointerId === held?.pointer && end(true);
  const onCancel = (event: PointerEvent) => event.pointerId === held?.pointer && end(false);
  const onDown = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    // The end of the last one never came.
    end(false);
    const kind = down(event);
    if (!kind) return;
    held = { pointer: event.pointerId, from: event[along], dragged: false, press: kind === "press", mouse: event.pointerType === "mouse" };
    page.addEventListener("pointermove", onMove);
    page.addEventListener("pointerup", onUp);
    page.addEventListener("pointercancel", onCancel);
  };
  // The browser would drag a link along by itself.
  const onDragStart = (event: Event) => held && event.preventDefault();
  // To hold a link for a while brings up its menu, which takes the finger away. That of a mouse is wanted.
  const onMenu = (event: Event) => {
    if (held?.mouse) end(false);
    else if (held) event.preventDefault();
  };
  node.addEventListener("pointerdown", onDown);
  node.addEventListener("contextmenu", onMenu);
  node.addEventListener("dragstart", onDragStart);
  return () => {
    end(false);
    node.removeEventListener("pointerdown", onDown);
    node.removeEventListener("contextmenu", onMenu);
    node.removeEventListener("dragstart", onDragStart);
  };
}

/** Where an element starts on the screen, and how many px there one of its own is: something around it may be zoomed or scaled. */
export function layoutOf(node: HTMLElement): { left: number; top: number; unit: number } {
  const { left, top, width } = boxAtRest(node);
  const unit = width / node.offsetWidth;
  return { left, top, unit: unit > 0 && Number.isFinite(unit) ? unit : 1 };
}

/** How long the page has to agree to where something was put down, in ms. A router may have to load first what it leads to. */
const PATIENCE = 350;

/** Calls `done` as soon as `agreed`, and else when the page has had its time. Returns a function that ends the waiting. */
export function whenAgreed(agreed: () => boolean, done: () => void): () => void {
  const since = performance.now();
  const look = () => {
    if (agreed() || performance.now() - since > PATIENCE) done();
    else frame = requestAnimationFrame(look);
  };
  // Whoever listens has answered by then, in most cases.
  let frame = requestAnimationFrame(look);
  return () => cancelAnimationFrame(frame);
}
