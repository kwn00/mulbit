import { PLAIN_SETTINGS } from "../../glass/support.ts";
import type { StyleObject } from "../../recipe/define.ts";

/** Where the reader wants to see less through glass, or none of it: there is no lens, and a drop stays solid. */
export const PLAIN = "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)";
/** The same as a page may say it for an element, with the weight of one attribute. */
export const PLAIN_SETTING = `:is(${PLAIN_SETTINGS})`;

/** `style` where the reader wants less transparency or more contrast, and no colours of their own. It adds no weight. */
export const whenPlain = (style: StyleObject): StyleObject => ({
  "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)": style,
  [`:where(${PLAIN_SETTINGS}) &`]: style,
});

/** The same where they want more contrast, and not only less transparency: for what is too pale at its edge. */
export const whenContrast = (style: StyleObject): StyleObject => ({
  "@media (prefers-contrast: more)": style,
  ':where([data-mulbit-contrast="more"]) &': style,
});
