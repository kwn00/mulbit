/** What a popup and the button that has opened it know of each other. For `pop-out.ts` and `use-pop-out.ts`. */

/**
 * On the pane while it moves. `popOut` in the recipes has the styles for it. It is `"blurred"` until one can read
 * what is in it: rows that rush past under the pointer do not answer it.
 */
export const MOVING = "data-popping";
/**
 * Said by an opener when what it has opened has taken its place, with `true` as the detail, and with `false` before it
 * is seen again. Its glass can be part of a larger pane, which has to know.
 */
export const VEILED = "mulbit-veiled";
export const px = (value: number) => `${value.toFixed(2)}px`;
export const number = (value: string) => Number.parseFloat(value) || 0;

/** What has opened a popup: the element that says it controls it. */
export function openerOf(popup: HTMLElement): HTMLElement | undefined {
  const root = popup.getRootNode() as Document | ShadowRoot;
  for (const each of root.querySelectorAll<HTMLElement>("[aria-controls]")) {
    const id = each.getAttribute("aria-controls");
    // The list in the popup can be what it controls.
    if (id && !popup.contains(each) && (id === popup.id || popup.querySelector(`#${CSS.escape(id)}`))) return each;
  }
  return undefined;
}

/** Whether the opener is a pane of its own. One that lies in a bar of glass leaves the bar where it is. */
export const isGlass = (opener: Element) => opener.matches(".mulbit-glass:not(.mulbit-glass *,.mulbit-on-glass *)");

/** The bar an opener lies in, or the item of a group that holds it. What has opened itself, such as a dialog, is none. */
export const barOf = (opener: Element) => opener.parentElement?.closest<HTMLElement>(".mulbit-glass:not([data-open])") ?? undefined;

/** Whether something has taken its place, or that of the bar it is in. */
export function isVeiled(opener: Element): boolean {
  for (let at: Element | null = opener; at; at = at.parentElement) if (getComputedStyle(at).opacity === "0") return true;
  return false;
}
