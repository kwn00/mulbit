/**
 * The elements in an element of the page. Not by `children`: a form has its fields as properties, and one that is named
 * "children", for how many of them come along, stands in the place of the list.
 */
export function* childrenOf(node: Element): Generator<Element> {
  for (let child = node.firstElementChild; child; child = child.nextElementSibling) yield child;
}

/** What an element is in, also out of a shadow root. */
export const parentOf = (node: Element): Element | undefined => node.parentElement ?? (node.parentNode as Partial<ShadowRoot> | null)?.host;
