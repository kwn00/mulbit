/**
 * Where scroll bars take room, the page keeps the place of its own while a dialog is open, or all of it would move. No
 * element reaches into that strip, not even a veil over the whole screen. All that is painted there is the colour of the
 * page, without its pictures. So the colour takes on the shade of the veils, and where the page is, a picture in the
 * colour as it was lies over it. That colour may let through what is under the page, and must not let the shade through.
 */

/** Every veil that is there, with its colour and how much it hides, 0 to 1. */
const veils = new Map<Element, { ink: string; share: number }>();
/** The colour of the page without them. */
let plain: string;
/** The pictures that keep it, and those that the page has itself, which lie over them. */
let kept: Keyframe;
let shade: Animation | undefined;

const isClear = (color: string) => /^(?:transparent|rgba\(.*, 0\))$/.test(color);
/** Where a picture begins in a list of them. */
const PICTURE = /(?:^|, )(?:none|url|[\w-]*(?:gradient|set|image))\b/g;

function draw(): void {
  const color = [...veils.values()].reduce((under, { ink, share }) => `color-mix(in srgb, ${ink} ${(share * 100).toFixed(2)}%, ${under})`, plain);
  const frame = { backgroundColor: color, ...kept };
  (shade?.effect as KeyframeEffect | undefined)?.setKeyframes([frame, frame]);
}

/** Looks at the page as it is without the shade. */
function look({ documentElement: root, body }: Document): void {
  shade?.cancel();
  const own = getComputedStyle(root);
  // What the root does not have itself it takes from the body.
  const owner = own.backgroundImage === "none" && isClear(own.backgroundColor) ? body : root;
  const { backgroundColor, backgroundImage, backgroundRepeat, backgroundBlendMode, colorScheme } = getComputedStyle(owner);
  shade = undefined;
  // The ground of the page has the colour scheme of the root. A body with another one cannot name it, so where it can be seen the strip stays as it is.
  if (colorScheme !== own.colorScheme && /^(?:transparent|rgba|.*\/)/.test(backgroundColor)) return;
  plain = isClear(backgroundColor) ? "Canvas" : backgroundColor;
  const pictures = backgroundImage === "none" ? [] : (backgroundImage.match(PICTURE) ?? []);
  /** What each of its pictures has of its own, and then what ours have. */
  const list = (theirs: string, ours: string) => {
    const values = theirs.split(", ");
    return [...pictures.map((_, i) => values[i % values.length]), ours, ours].join();
  };
  kept = {
    backgroundImage: [...(pictures.length ? [backgroundImage] : []), ...[plain, "Canvas"].map((color) => `linear-gradient(${color}, ${color})`)].join(),
    backgroundRepeat: list(backgroundRepeat, "repeat"),
    backgroundBlendMode: list(backgroundBlendMode, "normal"),
  };
  // It may just be on its way to another colour. What is over and holds its end does not count.
  const turning = owner.getAnimations().filter(({ playState }) => playState === "running");
  // An animation leaves nothing behind in the style of the page.
  shade = owner.animate([], { fill: "forwards" });
  draw();
  if (turning.length) void Promise.all(turning.map((each) => each.finished)).then(() => shade && look(owner.ownerDocument), () => {});
}

/** For the veil behind a dialog, where the page has such a strip. It follows the veil in every frame in which that changes. */
export function attachVeil(veil: HTMLElement): () => void {
  const page = veil.ownerDocument;
  let frame = 0;
  const follow = () => {
    cancelAnimationFrame(frame);
    const { backgroundColor, opacity } = getComputedStyle(veil);
    const [red, green, blue, share = 1] = (backgroundColor.match(/[\d.]+/g) ?? [0, 0, 0, 0]).map(Number);
    veils.set(veil, { ink: `rgb(${red} ${green} ${blue})`, share: share * Number(opacity) });
    draw();
    if (veil.getAnimations().length) frame = requestAnimationFrame(follow);
  };
  if (!veils.size) look(page);
  follow();
  const changes = new MutationObserver(follow);
  changes.observe(veil, { attributes: true });
  // The page can turn dark while it is open, and the veil with it.
  const again = () => {
    look(page);
    follow();
  };
  const themes = new MutationObserver(again);
  for (const node of [page.documentElement, page.body]) themes.observe(node, { attributes: true });
  const dark = matchMedia("(prefers-color-scheme: dark)");
  dark.addEventListener("change", again);
  return () => {
    cancelAnimationFrame(frame);
    changes.disconnect();
    themes.disconnect();
    dark.removeEventListener("change", again);
    veils.delete(veil);
    if (veils.size) return draw();
    shade?.cancel();
    shade = undefined;
  };
}
