/**
 * Names for the states a recipe styles. Components never invent class names for state: it is on the
 * element as a pseudo-class, an ARIA attribute or a `data-` attribute (Base UI's or ours).
 * Inside a slot, `&` is the element. A list wraps from the outside in.
 */
export const conditions = {
  /** A pointer that can hover is over it, and it can be used. */
  _hover: ["@media (hover: hover) and (pointer: fine)", "&:hover:not(:disabled,[data-disabled],[aria-disabled=true])"],
  /** Being pressed, by pointer or by key. */
  _active: ["&:active:not(:disabled,[data-disabled],[aria-disabled=true])"],
  _focusVisible: ["&:focus-visible"],
  /** The element or something in it has the keyboard's focus. */
  _focusWithin: ["&:has(:focus-visible)"],
  _disabled: ["&:is(:disabled,[data-disabled],[aria-disabled=true])"],
  _checked: ["&:is([data-checked],[aria-checked=true])"],
  _indeterminate: ["&[data-indeterminate]"],
  /** A toggle that is on. What has opened a menu says `data-pressed` as well, and is only open. */
  _pressed: ["&[data-pressed]:not([data-popup-open])"],
  /** The chosen one of a set: a tab, a segment, a page. */
  _selected: ["&:is([data-active],[data-selected],[aria-selected=true],[aria-current]:not([aria-current=false]))"],
  /** The option the keyboard or the pointer is on. */
  _highlighted: ["&[data-highlighted]"],
  _invalid: ["&:is([data-invalid],[aria-invalid=true])"],
  _readOnly: ["&[data-readonly]"],
  _loading: ["&[data-loading]"],
  _open: ["&:is([data-open],[data-popup-open],[data-panel-open])"],
  /** The first frame of something that appears, and the way out of something that goes. */
  _starting: ["&[data-starting-style]"],
  _ending: ["&[data-ending-style]"],
  /** A lens is on this pane: it bends what lies behind it, so it needs less blur. */
  _lens: ["&[data-lens]"],
  /** It lies on glass: in a pane, or in an element whose glass is a layer behind what is in it. */
  _onGlass: [":is(.mulbit-glass, .mulbit-on-glass) &"],
  _placeholder: ["&::placeholder"],
  _before: ["&::before"],
  _after: ["&::after"],
  /** Not `:dir(rtl)`, which older browsers only get as a list of languages. */
  _rtl: ['[dir="rtl"] &'],
  _horizontal: ["&[data-orientation=horizontal]"],
  _vertical: ["&[data-orientation=vertical]"],
  _reducedMotion: ["@media (prefers-reduced-motion: reduce)"],
  _forcedColors: ["@media (forced-colors: active)"],
  _moreContrast: ["@media (prefers-contrast: more)"],
  /** From this width of the screen on. */
  _sm: ["@media (min-width: 480px)"],
  _md: ["@media (min-width: 768px)"],
  _lg: ["@media (min-width: 1280px)"],
} as const satisfies Record<string, readonly string[]>;

export type Condition = keyof typeof conditions;
