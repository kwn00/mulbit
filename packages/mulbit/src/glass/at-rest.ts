/** The edges of a box, in px on the screen. */
export interface Edges {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Glass that gives way to a finger or flows just now, and where it lies at rest. */
const resting = new WeakMap<Element, () => Edges>();

/** Tells where a pane lies at rest while it is somewhere else. Without `where` it is back. */
export function restsAt(pane: Element, where?: () => Edges): void {
  if (where) resting.set(pane, where);
  else resting.delete(pane);
}

/** The box of an element as it is while no glass it is in, or is itself, is on the move. */
export function boxAtRest(node: Element): DOMRect {
  const box = node.getBoundingClientRect();
  let pane: Element | undefined;
  for (let at: Element | null = node; at; at = at.parentElement) if (resting.has(at)) pane = at;
  if (!pane) return box;
  const now = pane === node ? box : pane.getBoundingClientRect();
  const { left, top, right, bottom } = resting.get(pane)!();
  const wide = (right - left) / now.width;
  const high = (bottom - top) / now.height;
  if (!Number.isFinite(wide) || !Number.isFinite(high)) return box;
  return new DOMRect(left + (box.left - now.left) * wide, top + (box.top - now.top) * high, box.width * wide, box.height * high);
}
