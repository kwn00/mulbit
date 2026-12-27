export type VariantMap = Readonly<Record<string, readonly string[]>>;
type Props = Record<string, unknown>;

export interface RecipeFunction<Variants> {
  /** The class names for these variants. What is left out takes its default. */
  (variants?: Variants): string;
  readonly className: string;
  /** Every variant with its values. */
  readonly variants: VariantMap;
  readonly defaults: Readonly<Variants>;
  /** Takes the variants out of a component's props: `[variants, rest]`. */
  split<P extends Variants>(props: P): [Variants, Omit<P, keyof Variants>];
}

const has = (map: VariantMap, name: string) => Object.prototype.hasOwnProperty.call(map, name);

function suffixes(map: VariantMap, defaults: Props, given: Props = {}): string[] {
  const out: string[] = [];
  for (const name in map) {
    const value = given[name] ?? defaults[name];
    if (value === undefined || value === null) continue;
    const text = String(value);
    // A boolean that is off has no class unless the recipe styles `false`.
    if (map[name]!.includes(text)) out.push(`--${name}_${text}`);
  }
  return out;
}

const join = (base: string, tails: string[]) => tails.reduce((all, tail) => `${all} ${base}${tail}`, base);

function splitter(map: VariantMap) {
  return (props: Props): [Props, Props] => {
    const variants: Props = {};
    const rest: Props = {};
    for (const name in props) (has(map, name) ? variants : rest)[name] = props[name];
    return [variants, rest];
  };
}

/** Used by the generated files. */
export function createRecipe<Variants>(
  className: string,
  variants: VariantMap,
  defaults: Variants,
): RecipeFunction<Variants> {
  const recipe = (given?: Variants) => join(className, suffixes(variants, defaults as Props, given as Props));
  return Object.assign(recipe, { className, variants, defaults, split: splitter(variants) }) as RecipeFunction<Variants>;
}

export interface SlotRecipeRuntime<Slot extends string, Variants> {
  /** The class names of every slot for these variants. */
  (variants?: Variants): Record<Slot, string>;
  readonly className: string;
  readonly slots: readonly Slot[];
  readonly variants: VariantMap;
  readonly defaults: Readonly<Variants>;
  split<P extends Variants>(props: P): [Variants, Omit<P, keyof Variants>];
}

/** Used by the generated files. */
export function createSlotRecipe<Slot extends string, Variants>(
  className: string,
  slots: readonly Slot[],
  variants: VariantMap,
  defaults: Variants,
): SlotRecipeRuntime<Slot, Variants> {
  const recipe = (given?: Variants) => {
    const tails = suffixes(variants, defaults as Props, given as Props);
    const out = {} as Record<Slot, string>;
    for (const slot of slots) out[slot] = join(`${className}__${slot}`, tails);
    return out;
  };
  return Object.assign(recipe, {
    className,
    slots,
    variants,
    defaults,
    split: splitter(variants),
  }) as SlotRecipeRuntime<Slot, Variants>;
}
