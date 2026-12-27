const STOPS = ":is(a[href],button,input,select,textarea,summary,[tabindex]):not(:disabled,[aria-disabled=true])";

const middleOf = (node: Element): readonly [number, number] => {
  const { x, y, width, height } = node.getBoundingClientRect();
  return [x + width / 2, y + height / 2];
};

/**
 * For an item that is about to be taken out of the page. If it has the focus, the focus would fall to the top of the
 * page. So it goes to the nearest item that is left, as the glass does, unless the page puts it somewhere itself.
 */
export function passFocus(item: HTMLElement, items: ReadonlyMap<HTMLElement, unknown>): void {
  const page = item.ownerDocument;
  const holder = page.activeElement;
  if (!holder || !item.contains(holder)) return;
  const focusVisible = holder.matches(":focus-visible");
  const [x, y] = middleOf(item);
  // By then React has finished, and the page has had its say.
  queueMicrotask(() => {
    if (item.isConnected || (page.activeElement && page.activeElement !== page.body)) return;
    let best: HTMLElement | undefined;
    let least = Infinity;
    for (const other of items.keys()) {
      const stop = other.isConnected ? (other.matches(STOPS) ? other : other.querySelector<HTMLElement>(STOPS)) : null;
      if (!stop) continue;
      const [left, top] = middleOf(other);
      const far = Math.hypot(left - x, top - y);
      if (far < least) [best, least] = [stop, far];
    }
    best?.focus({ preventScroll: true, focusVisible } as FocusOptions);
  });
}
