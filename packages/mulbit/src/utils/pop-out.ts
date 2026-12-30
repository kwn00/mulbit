import { boxAtRest } from "../glass/at-rest.ts";
import { barOf, isGlass, MOVING, number, openerOf, px, VEILED } from "./opener.ts";

export interface PopOutOptions {
  /**
   * The pane comes to rest away from what opened it, in the middle of the screen. Then only glass turns into it,
   * and is gone as long as the pane is there. @default false
   */
  far?: boolean | undefined;
}

/** A box in px, from the top left of what the pane is positioned in. */
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
  corner: Corner;
}
interface Corner {
  radius: number;
  /** The number in `corner-shape: superellipse()`: 1 is round, and with more it runs into the sides more smoothly. */
  curve: number;
}

/** What the way out and the way back take, in lengths of `duration.morph`. */
const OUT = 1.25;
const BACK = 0.95;
/**
 * The way back is a spring that comes to rest without a swing. What is a little too far for a menu is a lot for the
 * button it goes into: the button would show all round the pane.
 */
const RETURN = "cubic-bezier(0.28, 0.4, 0.05, 1)";
/** How much of the pane may miss the opener for it to be covered, in px. */
const SLACK = 6;

/** Up to this many times the shorter side of its opener, the glass around it is a bar. */
const BAR = 1.5;

/** "400ms" and ".4s" as milliseconds. */
const time = (value: string) => number(value) * (/\ds\s*$/.test(value) ? 1000 : 1);

/** Every `corner-shape` is a superellipse in computed style. Where there is none, corners are round. */
const curveOf = (style: CSSStyleDeclaration) =>
  Number(/superellipse\(([\d.]+)\)/.exec(String((style as CSSStyleDeclaration & Record<string, unknown>).cornerTopLeftShape))?.[1] ?? 1);
const cornerOf = (style: CSSStyleDeclaration, { width, height }: { width: number; height: number }): Corner => ({
  radius: Math.min(number(style.borderTopLeftRadius), width / 2, height / 2),
  curve: curveOf(style),
});

/** Animates and holds the end, and asks for the next best thing where `linear()` is not known as an easing. */
function animate(node: Element, frames: Keyframe[], options: KeyframeAnimationOptions): Animation {
  try {
    return node.animate(frames, { fill: "both", ...options });
  } catch {
    return node.animate(frames, { fill: "both", ...options, easing: "cubic-bezier(.3, 1.1, .45, 1)" });
  }
}

/**
 * Lets the pane of a popup grow out of what opened it, and go back into it. It starts with the box and the
 * corners of the opener and reaches its own with a spring, while its content, the first child of the pane,
 * comes into focus inside. If the pane lies over the opener in the end, the opener is gone meanwhile. So is the bar
 * it is in, if the pane covers all of that: its rounder corners would be seen beside those of the pane.
 *
 * The pane really has the sizes in between and is not scaled, so its rim, its corners and its lens are right all
 * the way. What is in it keeps the size it will have and is only transformed, so no text is laid out again.
 * Where that cannot be done, or the reader wants less motion, the transitions of the recipe are all there is.
 */
export function attachPopOut(pane: HTMLElement, { far = false }: PopOutOptions = {}): () => void {
  if (typeof pane.animate !== "function" || typeof MutationObserver === "undefined") return () => {};
  let opener: HTMLElement | undefined;
  /** What turns into the pane: the opener, or all of the bar it is in where the pane covers that. */
  let source: HTMLElement | undefined;
  /** Keeps the source out of sight. */
  let veil: Animation | undefined;
  let running: Animation[] = [];
  let held: HTMLElement | undefined;
  let open = !pane.hasAttribute("data-ending-style");

  const find = () => {
    const found = openerOf(pane);
    return found && far && !isGlass(found) ? undefined : found;
  };
  const watch = () => {
    turns.disconnect();
    if (opener) turns.observe(opener, { attributes: true, attributeFilter: ["data-popup-open"] });
  };
  const release = () => {
    for (const animation of running) animation.cancel();
    running = [];
    pane.removeAttribute(MOVING);
    held?.style.removeProperty("width");
    held?.style.removeProperty("height");
    held = undefined;
  };
  let telling: ReturnType<typeof setTimeout> | undefined;
  const tell = (gone: boolean, after = 0) => {
    clearTimeout(telling);
    const node = source;
    const say = () => node?.dispatchEvent(new CustomEvent(VEILED, { bubbles: true, detail: gone }));
    if (after) telling = setTimeout(say, after);
    else say();
  };
  const uncover = () => {
    if (veil) tell(false);
    veil?.cancel();
    veil = undefined;
  };

  /** Where the pane comes to rest, whatever it is transformed by. */
  const rest = (host: Element, style: CSSStyleDeclaration): Box => {
    const width = number(style.width);
    const height = number(style.height);
    let left = pane.offsetLeft;
    let top = pane.offsetTop;
    if (!host.hasAttribute("data-side")) {
      // In the middle of the screen it can lie between two pixels. Its scale leaves its own middle where it is.
      const outer = host.getBoundingClientRect();
      const inner = pane.getBoundingClientRect();
      left = inner.left + (inner.width - width) / 2 - outer.left;
      top = inner.top + (inner.height - height) / 2 - outer.top;
    }
    return { left, top, width, height, corner: cornerOf(style, { width, height }) };
  };
  /** Where the source is, seen from what the pane is positioned in. */
  const boxOf = (node: Element, host: Element, { left, top, width, height } = boxAtRest(node)): Box => {
    const outer = host.getBoundingClientRect();
    return { left: left - outer.left, top: top - outer.top, width, height, corner: cornerOf(getComputedStyle(node), { width, height }) };
  };
  const covers = (own: Box, other: Box) =>
    other.left > own.left - SLACK &&
    other.top > own.top - SLACK &&
    other.left + other.width < own.left + own.width + SLACK &&
    other.top + other.height < own.top + own.height + SLACK;

  const sourceFor = (opener: HTMLElement, own: Box, host: Element): HTMLElement => {
    const bar = far || isGlass(opener) ? undefined : barOf(opener);
    if (!bar) return opener;
    const [all, one] = [boxOf(bar, host), boxOf(opener, host)];
    // A bar is not much higher than its buttons. A card with a button in it stays where it is.
    return covers(own, all) && Math.min(all.width, all.height) < BAR * Math.min(one.width, one.height) ? bar : opener;
  };

  const play = () => {
    const style = getComputedStyle(pane);
    const content = pane.firstElementChild as HTMLElement | null;
    const host = pane.offsetParent;
    if (open || !opener) opener = find() ?? opener;
    watch();
    if (!opener?.isConnected || !host || !content) return void release();
    // On the way back it is the same as on the way out.
    if (open || !source?.isConnected) source = undefined;
    // Turned round halfway: it goes on from where it is.
    const now = running.length
      ? {
          box: { left: number(style.left), top: number(style.top), width: number(style.width), height: number(style.height), corner: { radius: number(style.borderTopLeftRadius), curve: curveOf(style) } },
          pane: style.opacity,
          content: getComputedStyle(content).opacity,
          blur: getComputedStyle(content).filter,
        }
      : undefined;
    release();
    const own = rest(host, style);
    source ??= sourceFor(opener, own, host);
    const seenNow = getComputedStyle(source).opacity;
    const there = boxOf(source, host);
    // Under a finger it has swollen, and that is what is seen to turn into the pane.
    const start = open ? boxOf(source, host, source.getBoundingClientRect()) : own;
    const hides = far || covers(own, there);
    const morph = time(style.getPropertyValue("--mulbit-duration-morph"));
    const still = !morph || pane.hasAttribute("data-instant");
    const duration = still ? time(style.getPropertyValue(`--mulbit-duration-${open ? "enter" : "exit"}`)) : morph * (open ? OUT : BACK);
    const gone = now ? seenNow : open || !hides ? "1" : "0";
    veil?.cancel();
    veil = undefined;
    if (hides || gone !== "1") {
      // It goes as the pane comes and comes back when the pane is almost there, or it would be seen behind the rounder
      // corners of the bubble.
      const [from, to] = still ? [0, 1] : open ? [0.02, 0.12] : [0.42, 0.58];
      const until = open ? "0" : "1";
      veil = animate(
        source,
        [{ opacity: gone }, { opacity: gone, offset: from }, { opacity: until, offset: to }, { opacity: until }],
        { duration: pane.hasAttribute("data-instant") ? 0 : duration },
      );
      tell(open, pane.hasAttribute("data-instant") ? 0 : (duration * (from + to)) / 2);
    }
    if (still || !own.width || !there.width) return;

    const easing = open ? style.getPropertyValue("--mulbit-easing-settle").trim() || "ease-out" : RETURN;
    const [from, to] = [now?.box ?? start, open ? own : there];
    const frame = ({ left, top, width, height }: Box): Keyframe => ({
      left: px(left),
      top: px(top),
      width: px(width),
      height: px(height),
      scale: 1,
      // Here and not in the recipe, so that a size in a `style` does not hold it back.
      minWidth: 0,
      minHeight: 0,
      maxWidth: "none",
      maxHeight: "none",
    });
    // Not where corners are round for the sake of what is behind them (`base.css`): between two round ones Safari works out
    // one that is not quite round, and draws the blur too far down and to the right until the pane is there.
    const smooth = style.getPropertyValue("--mulbit-corner-shape").trim() !== "round";
    const rounded = ({ radius, curve }: Corner, offset?: number): Keyframe => ({
      borderRadius: px(radius),
      ...(smooth && { cornerShape: `superellipse(${curve})` }),
      ...(offset !== undefined && { offset }),
    });
    // On its way it is a bubble, rounder than what it comes from and what it becomes. A bubble has round corners, and
    // the smooth ones of the pane come with its straight sides: a pill with such corners would look square.
    const bubble = (share: number, round: number, curve: number): Corner => {
      const side = Math.min(from.width + (to.width - from.width) * share, from.height + (to.height - from.height) * share);
      return { radius: Math.max(side * round, Math.min(from.corner.radius, to.corner.radius)), curve };
    };
    // On the way back it is as round as the button long before it is as small: a drop, and not a tile.
    const last = to.corner.radius / Math.max(1, Math.min(to.width, to.height));
    const corners = open
      ? [rounded(bubble(0.45, 0.43, 1), 0.16), rounded(bubble(0.86, 0.32, (1 + to.corner.curve) / 2), 0.3), rounded(to.corner, 0.55)]
      : [rounded(bubble(0.41, 0.43, 1), 0.16), rounded(bubble(0.74, (0.43 + last) / 2, to.corner.curve), 0.3), rounded(bubble(0.91, last, to.corner.curve), 0.5)];
    // The content is as wide as the pane, or as high if that is more, and stays at the edge the pane grows from.
    const height = (there.top + there.height / 2 - own.top) / own.height;
    const upright = height < 0.34 ? 0 : height > 0.66 ? 1 : 0.5;
    const inside = (box: Box) => {
      const scale = Math.max(box.width / own.width, box.height / own.height);
      return `translate(${px((box.width - own.width * scale) / 2)}, ${px((box.height - own.height * scale) * upright)}) scale(${scale.toFixed(4)})`;
    };
    if (host.hasAttribute("data-side")) {
      // Its size is what the popup is placed by, and must not follow the pane.
      held = host as HTMLElement;
      held.style.width = px(own.width);
      held.style.height = px(own.height);
    }
    content.style.setProperty("--mulbit-pop-width", px(own.width));
    content.style.setProperty("--mulbit-pop-height", px(own.height));
    pane.setAttribute(MOVING, "blurred");
    const at = open
      ? { pane: [0.02, 0.1], content: [0.06, 0.32], blur: 0.46, glow: [0.1, 0.55] }
      : { pane: [0.5, 0.82], content: [0.05, 0.42], blur: 0.42, glow: [0.45, 0.9] };
    const [clear, dim] = open ? ["1", now?.pane ?? "0"] : ["0", now?.pane ?? "1"];
    const seen = now?.content ?? (open ? "0" : "1");
    const sharp = "blur(0px)";
    const soft = "blur(10px)";
    const shape = animate(pane, [frame(from), frame(to)], { duration, easing });
    const [starts, ends] = at.content as [number, number];
    const fade = animate(content, [{ opacity: seen }, { opacity: seen, offset: starts / ends }, { opacity: clear }], { duration: duration * ends });
    running = [
      shape,
      animate(pane, [rounded(from.corner), ...corners, rounded(to.corner)], { duration }),
      animate(pane, [{ opacity: dim }, { opacity: dim, offset: at.pane[0]! }, { opacity: clear, offset: at.pane[1]! }, { opacity: clear }], { duration }),
      animate(pane, [{ opacity: 0 }, { opacity: open ? 0.85 : 0.4, offset: at.glow[0]! }, { opacity: 0, offset: at.glow[1]! }, { opacity: 0 }], { duration, pseudoElement: "::after" }),
      animate(content, [{ transform: inside(from) }, { transform: inside(to) }], { duration, easing }),
      fade,
      animate(content, [{ filter: now && now.blur !== "none" ? now.blur : open ? soft : sharp }, { filter: open ? sharp : soft, offset: at.blur }, { filter: open ? sharp : soft }], { duration }),
    ];
    // Something in it gets the focus now, and the page would scroll to where that is: in a wide pane far down, as large as
    // the pane. So the content lies where it will be for as long as it is not seen yet.
    if (open && !now) {
      const atRest = { transform: `translate(${px(own.left - from.left)}, ${px(own.top - from.top)})` };
      running.push(animate(content, [atRest, atRest], { duration: duration * starts, fill: "none" }));
    }
    const ours = running;
    // Not after so many ms: on a busy page the pane is still behind, and other rows would lie under the pointer.
    if (open) fade.finished.then(() => running === ours && pane.setAttribute(MOVING, ""), () => {});
    shape.finished.then(
      () => {
        // On the way out the popup is taken away first, or it would be there again for a moment.
        const end = () => {
          if (running === ours) release();
        };
        if (open) end();
        else requestAnimationFrame(end);
      },
      () => {},
    );
  };

  const look = () => {
    const next = !pane.hasAttribute("data-ending-style");
    if (next === open) return;
    open = next;
    if (first) return;
    play();
  };
  const states = new MutationObserver(look);
  states.observe(pane, { attributes: true, attributeFilter: ["data-ending-style"] });
  // Several triggers can share a popup, and it goes from one to the other without closing.
  const turns = new MutationObserver(() => {
    if (!open || first || !opener || opener.hasAttribute("data-popup-open")) return;
    const next = find();
    if (!next || next === opener) return;
    release();
    uncover();
    opener = next;
    watch();
    // The popup is on its way there and arrives in the next frame.
    moves = requestAnimationFrame(() => {
      moves = requestAnimationFrame(() => open && rested(next));
    });
  });
  let moves = 0;

  /** It is there already, and lies over what opened it. */
  const rested = (by: HTMLElement | undefined) => {
    uncover();
    opener = by;
    watch();
    const host = pane.offsetParent;
    if (!opener || !host) return;
    const own = rest(host, getComputedStyle(pane));
    source = sourceFor(opener, own, host);
    if (far || covers(own, boxOf(source, host))) {
      veil = animate(source, [{ opacity: 0 }, { opacity: 0 }], { duration: 0 });
      tell(true);
    }
  };

  // By the next frame it has its place on the screen.
  const appears = pane.hasAttribute("data-starting-style");
  let first = requestAnimationFrame(() => {
    first = 0;
    if (!open) return;
    if (!appears) {
      // It was open from the start.
      rested(find());
      return;
    }
    play();
  });

  return () => {
    cancelAnimationFrame(first);
    cancelAnimationFrame(moves);
    states.disconnect();
    turns.disconnect();
    release();
    uncover();
  };
}
