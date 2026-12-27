/**
 * Recipes describe how a component looks. They are read by `scripts/build.ts` only, which
 * turns each into a stylesheet and a small function that returns class names. Nothing of what is
 * written in a recipe reaches the browser as JavaScript.
 */

export type StyleValue = string | number;
/** CSS in camelCase. Nested keys are selectors (`&…`), at-rules (`@…`) or conditions (`_hover`). */
export interface StyleObject {
  [key: string]: StyleValue | StyleObject | undefined;
}

export type VariantStyles<Style> = Record<string, Record<string, Style>>;

export type Selection<Variants> = {
  [Name in keyof Variants]?: keyof Variants[Name] | (true extends BooleanOf<keyof Variants[Name]> ? boolean : never);
};
type BooleanOf<Key> = Key extends "true" | "false" ? true : never;

export interface Recipe<Variants extends VariantStyles<StyleObject> = VariantStyles<StyleObject>> {
  /** kebab-case, without the prefix: it becomes `.mulbit-<name>`. */
  name: string;
  /** One line for the docs. */
  description?: string;
  base: StyleObject;
  variants?: Variants;
  /** Styles for a combination of variants. They win over the variants on their own. */
  compoundVariants?: Array<Selection<Variants> & { css: StyleObject }>;
  defaultVariants?: Selection<Variants>;
  /** `@keyframes` by name, without the prefix. Write `animationName: "mulbit-<name>"`. */
  keyframes?: Record<string, Record<string, StyleObject>>;
}

export type SlotStyles<Slot extends string> = Partial<Record<Slot, StyleObject>>;

export interface SlotRecipe<
  Slot extends string = string,
  Variants extends VariantStyles<SlotStyles<Slot>> = VariantStyles<SlotStyles<Slot>>,
> {
  name: string;
  description?: string;
  slots: readonly Slot[];
  base: SlotStyles<Slot>;
  variants?: Variants;
  compoundVariants?: Array<Selection<Variants> & { css: SlotStyles<Slot> }>;
  defaultVariants?: Selection<Variants>;
  keyframes?: Record<string, Record<string, StyleObject>>;
}

export function defineRecipe<const Variants extends VariantStyles<StyleObject>>(recipe: Recipe<Variants>) {
  return recipe;
}

export function defineSlotRecipe<
  const Slot extends string,
  const Variants extends VariantStyles<SlotStyles<NoInfer<Slot>>>,
>(recipe: SlotRecipe<Slot, Variants>) {
  return recipe;
}
