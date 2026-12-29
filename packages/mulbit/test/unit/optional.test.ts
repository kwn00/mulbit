import { expectTypeOf, it } from "vitest";
import type { AccordionItemProps } from "../../src/components/accordion/index.ts";
import type { LensOptions } from "../../src/glass/attach.ts";
import type { GlassTintingOptions, ThemeScriptOptions } from "../../src/theme/script.ts";

it("takes undefined for what may be left out, as a page with exact types passes on what it has been given itself", () => {
  expectTypeOf<{ disabled: undefined; value: undefined }>().toExtend<AccordionItemProps>();
  expectTypeOf<{ storageKey: undefined; defaultMode: undefined }>().toExtend<ThemeScriptOptions>();
  expectTypeOf<{ storageKey: undefined; defaultTinting: undefined }>().toExtend<GlassTintingOptions>();
  expectTypeOf<Record<keyof LensOptions, undefined>>().toExtend<LensOptions>();
});
