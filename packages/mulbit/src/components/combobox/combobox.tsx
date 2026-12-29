"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { createContext, type CSSProperties, type ForwardedRef, forwardRef, type ReactElement, type ReactNode, type RefCallback, type RefObject, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { combobox, type ComboboxSlot, type ComboboxVariants } from "../../generated/recipes/combobox.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { CheckIcon, ChevronDownIcon, ClearIcon, CloseIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { isMeant } from "../../utils/korean-search.ts";
import { useInLayer } from "../../utils/layers.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { splitTheme } from "../../utils/split-theme.ts";
import { notWhile, useDisabled } from "../../utils/use-disabled.ts";
import { ProgressCircle } from "../progress-circle/progress-circle.tsx";

/** What there is to choose from. It may have more in it, for you to draw. */
export interface ComboboxOption {
  value: string;
  /** What is written in the field once it is chosen, and what it is found by. */
  label: string;
  /** Other words it is found by, such as an English name. They are not shown. */
  keywords?: readonly string[] | undefined;
}

export interface ComboboxOptionGroup<Option> {
  label?: ReactNode;
  items: readonly Option[];
}

export interface ComboboxRootProps<Option extends ComboboxOption = ComboboxOption, Multiple extends boolean | undefined = false>
  extends Omit<
    BaseCombobox.Root.Props<string, Multiple, Option>,
    "items" | "multiple" | "filteredItems" | "filter" | "value" | "defaultValue" | "itemToStringLabel" | "itemToStringValue" | "isItemEqualToValue" | "inline" | "virtualized" | "grid"
  > {
  /** What there is to choose from, or groups of it as `[{ label, items }]`. Keep it the same between renders where you can. */
  items: ReadonlyArray<Option | ComboboxOptionGroup<Option>>;
  /** Several can be chosen, and `value` is a list. @default false */
  multiple?: Multiple | undefined;
  /** The `value` of the chosen option, or `null`. With `multiple` it is a list. */
  value?: (Multiple extends true ? readonly string[] : string) | null | undefined;
  defaultValue?: (Multiple extends true ? readonly string[] : string) | null | undefined;
  /** Whether an option belongs in the list for what was typed. `null` shows all of `items`, as they come from a server that has searched already. @default by label and keywords */
  filter?: ((option: Option, query: string) => boolean) | null | undefined;
  /** Called with what the list is to be narrowed by: at every key, also within a Korean syllable, and with `""` when that is over. The time to ask a server. */
  onQueryChange?: ((query: string) => void) | undefined;
  /** Marks the first option while one types, so that Enter chooses it. @default true */
  autoHighlight?: boolean | undefined;
}

interface Shared {
  labelOf(value: string): string;
  multiple: boolean;
  /** Whether the options are still on their way. */
  loading: RefObject<boolean>;
  /** The arrow keys have marked the row, and not what is typed or a pointer. */
  byKeys: boolean;
  /** For the ref of the field, which a fieldset around it may turn off. */
  within: RefCallback<Element> | undefined;
  /** It does, and nothing else. */
  offBySet: boolean;
}
const SharedContext = createContext<Shared>({ labelOf: (value) => value, multiple: false, loading: { current: false }, byKeys: false, within: undefined, offBySet: false });

const isGroup = <Option,>(item: Option | ComboboxOptionGroup<Option>): item is ComboboxOptionGroup<Option> =>
  Array.isArray((item as Partial<ComboboxOptionGroup<Option>>).items);
const isKnownAs = ({ label, keywords = [] }: ComboboxOption, query: string) => isMeant([label, ...keywords], query);

/** Give it the `items`; it finds what is typed among them and hands them to `Combobox.Content` one by one. */
export function ComboboxRoot<Option extends ComboboxOption = ComboboxOption, Multiple extends boolean | undefined = false>({
  items,
  filter = isKnownAs,
  onQueryChange,
  onInputValueChange,
  open,
  defaultOpen = false,
  onValueChange,
  onOpenChange,
  onOpenChangeComplete,
  onItemHighlighted,
  autoHighlight = true,
  multiple,
  disabled: own = false,
  children,
  ...props
}: ComboboxRootProps<Option, Multiple>) {
  // What has been chosen keeps its label when a server sends other options.
  const labels = useRef(new Map<string, string>());
  const collection = useMemo(() => {
    for (const item of items) for (const option of isGroup(item) ? item.items : [item]) labels.current.set(option.value, option.label);
    return BaseCombobox.createItems(items as readonly Option[] as never, { getValue: (option: Option) => option.value, getLabel: (option: Option) => option.label });
  }, [items]);
  const labelOf = useCallback((value: string) => labels.current.get(value) ?? "", []);
  const loading = useRef(false);
  const [byKeys, setByKeys] = useState(false);
  // Its chips are no controls of the browser, so Base UI has to know of a fieldset.
  const [disabled, within] = useDisabled(own);
  const offBySet = disabled && !own;
  const shared = useMemo(() => ({ labelOf, multiple: !!multiple, loading, byKeys, within, offBySet }), [labelOf, multiple, byKeys, within, offBySet]);
  const asked = useRef("");
  /** What was typed is gone, and the list still shows what it has found. */
  const over = useRef(false);
  const ask = (query: string) => {
    over.current = false;
    if (query === asked.current) return;
    asked.current = query;
    onQueryChange?.(query);
  };
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <SharedContext.Provider value={shared}>
      <BaseCombobox.Root<string, Multiple, Option>
        {...(props as object)}
        open={open}
        defaultOpen={defaultOpen}
        // Told of the fieldset while the list is open, it could not be closed any more. It stays open for a form that is only
        // locked while it saves, and what is pressed in it does nothing.
        disabled={(open ?? isOpen) ? own : disabled}
        onValueChange={notWhile(disabled, onValueChange)}
        onOpenChange={(open, details) => {
          onOpenChange?.(open, details);
          if (details.isCanceled) return;
          setIsOpen(open);
          if (open) setByKeys(details.reason === "list-navigation");
          // Opened again before it was closed, so that the end of that never came.
          if (open && over.current) ask("");
        }}
        multiple={multiple}
        items={collection as never}
        filter={filter}
        itemToStringLabel={labelOf}
        autoHighlight={autoHighlight}
        onInputValueChange={(text, details) => {
          onInputValueChange?.(text, details);
          if (details.isCanceled) return;
          if (details.reason === "input-change") setByKeys(false);
          // The label of what was chosen is written there too, and is no question.
          if (details.reason === "input-change" || details.reason === "clear-press") ask(text.trim());
          else over.current = true;
        }}
        onOpenChangeComplete={(open) => {
          onOpenChangeComplete?.(open);
          // Not before the list is out of sight, or it would change on its way.
          if (!open) ask("");
        }}
        onItemHighlighted={(value, details) => {
          onItemHighlighted?.(value, details);
          if (details.reason !== "none") setByKeys(details.reason === "keyboard");
        }}
      >
        {children}
      </BaseCombobox.Root>
    </SharedContext.Provider>
  );
}

export interface ComboboxInputProps extends Omit<BaseCombobox.Input.Props, "size" | "prefix" | "className" | "style" | "render">, ComboboxVariants {
  /** Seen while it is empty. It cannot stand in for a label. */
  placeholder?: string | undefined;
  prefixIcon?: ReactNode;
  /** A button that takes back what was chosen. */
  clearable?: boolean | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  /** Class names for the parts inside. `className` is for the box. */
  classNames?: Partial<Record<ComboboxSlot, string>> | undefined;
}

/** The field one writes in. `ref` is the input, `className` and `style` go on the box around it. */
export const ComboboxInput = forwardRef<HTMLInputElement, ComboboxInputProps>(function ComboboxInput(
  { prefixIcon, clearable, className, style, classNames, onChange, onClick, onKeyDown, onCompositionStart, placeholder, ...props },
  ref,
) {
  const labels = useLabels();
  const [variants, own] = combobox.split(props);
  const [theme, rest] = splitTheme(own);
  const classes = combobox(variants);
  const pane = useGlass({ material: "regular", disabled: variants.variant !== "glass" });
  const { labelOf, multiple, loading, within, offBySet } = useContext(SharedContext);
  const typed = useRef(false);
  const slot = (name: ComboboxSlot) => cx(classes[name], classNames?.[name]);
  const input = (hint: string | undefined) => (
    <BaseCombobox.Input
      key="input"
      autoCapitalize="none"
      spellCheck={false}
      {...rest}
      ref={ref}
      // The browser turns it off in a fieldset, and on again at once. By this it could not have the focus yet: see `useDisabled`.
      render={(props, { disabled }) => <input {...props} disabled={disabled && !offBySet} />}
      placeholder={hint}
      className={slot("input")}
      onChange={(event) => {
        onChange?.(event);
        // Safari has no composition for Korean. It writes "가" in the place of "ㄱ" and calls that a replacement, as others
        // do when they fill in a field. Base UI would neither open the list for it nor mark the first row.
        const input = event.nativeEvent as InputEvent;
        if (input.inputType !== "insertReplacementText") typed.current = !!input.inputType;
        else if (typed.current) Object.defineProperty(input, "inputType", { value: "insertText" });
      }}
      onClick={(event) => {
        onClick?.(event);
        // A `BottomSheet` keeps a tap to itself and sends on a click alone. Base UI opens the list by what comes before one.
        const input = event.currentTarget;
        if (!event.nativeEvent.isTrusted && input.getAttribute("aria-expanded") !== "true") input.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // What is listed while more is on its way was found for the letters before. Base UI would choose from that. With
        // nothing listed it would take away what is typed and let the form be sent. A key of 229 only ends a syllable.
        if (event.key !== "Enter" || event.which === 229 || !loading.current || event.currentTarget.getAttribute("aria-expanded") !== "true") return;
        event.preventDefault();
        event.preventBaseUIHandler();
      }}
      onCompositionStart={(event) => {
        onCompositionStart?.(event);
        // Base UI would wait with the search until the syllable is finished, and with "서" on the screen the list
        // would still have everything in it. Not told of it, it searches with every key.
        event.preventBaseUIHandler();
      }}
    />
  );
  return (
    <BaseCombobox.InputGroup {...theme} ref={useMergedRefs<HTMLDivElement>(within, pane.ref)} className={cx(pane.className, slot("root"), className)} style={style} data-multiple={multiple ? "" : undefined}>
      {prefixIcon && (
        <span className={slot("prefixIcon")} aria-hidden>
          {prefixIcon}
        </span>
      )}
      {multiple ? (
        <BaseCombobox.Chips className={slot("chips")}>
          <BaseCombobox.Value>
            {(values: readonly string[]) => (
              <>
                {values.map((value) => (
                  <BaseCombobox.Chip key={value} className={slot("chip")} data-chip="" aria-label={labelOf(value)}>
                    <span className={slot("chipText")}>{labelOf(value)}</span>
                    <BaseCombobox.ChipRemove className={slot("chipRemove")} aria-label={`${labelOf(value)} ${labels.remove}`}>
                      <CloseIcon strokeWidth={2.6} />
                    </BaseCombobox.ChipRemove>
                  </BaseCombobox.Chip>
                ))}
                {input(values.length ? undefined : placeholder)}
              </>
            )}
          </BaseCombobox.Value>
        </BaseCombobox.Chips>
      ) : (
        input(placeholder)
      )}
      {clearable && (
        <BaseCombobox.Clear className={slot("clear")} aria-label={labels.clear}>
          <ClearIcon />
        </BaseCombobox.Clear>
      )}
      {/* It says what it does, and not once more what the field is called. */}
      <BaseCombobox.Trigger className={slot("trigger")} aria-label={labels.showOptions} aria-labelledby={undefined}>
        <ChevronDownIcon />
      </BaseCombobox.Trigger>
    </BaseCombobox.InputGroup>
  );
});

export interface ComboboxContentProps<Option = ComboboxOption>
  extends Omit<BaseCombobox.Popup.Props, "children">,
    Pick<BaseCombobox.Positioner.Props, "side"> {
  /** Draws an option, or with groups a `Combobox.Group` of them. */
  children: (item: Option, index: number) => ReactNode;
  /** What is said when nothing was found. @default "결과가 없어요" */
  empty?: ReactNode;
  /** The options are on their way: that is said in the place of `empty`, and until then Enter chooses nothing. */
  loading?: boolean | undefined;
  /** Which end of the field the list is level with. @default "start" */
  align?: BaseCombobox.Positioner.Props["align"];
  /** How far the list is from the field, in px. @default 8 */
  sideOffset?: BaseCombobox.Positioner.Props["sideOffset"];
  /** Where the list is put. @default document.body */
  container?: BaseCombobox.Portal.Props["container"];
}

/** The list, on glass. It is at least as wide as the field, and scrolls when it is long. */
export const ComboboxContent = forwardRef(function ComboboxContent(
  { children, empty, loading, side = "bottom", align = "start", sideOffset = 8, container, className, ...props }: ComboboxContentProps<unknown>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const labels = useLabels();
  const classes = combobox();
  const pane = useGlass({ material: "thick", elevation: "floating" });
  const { loading: waiting, byKeys } = useContext(SharedContext);
  useEffect(() => void (waiting.current = !!loading), [waiting, loading]);
  return (
    <BaseCombobox.Portal container={container} {...useScopedTheme()}>
      <BaseCombobox.Positioner className={classes.positioner} side={side} align={align} sideOffset={sideOffset} collisionPadding={12}>
        <BaseCombobox.Popup {...props} ref={useMergedRefs<HTMLDivElement>(ref, pane.ref, useInLayer())} className={withClass(cx(pane.className, classes.popup), className)}>
          {/* Both stay there, empty or not: a screen reader only tells what changes in them. */}
          <BaseCombobox.Status>
            {loading && (
              <span className={classes.status}>
                <ProgressCircle size="small" tone="inherit" aria-hidden />
                {labels.loading}
              </span>
            )}
          </BaseCombobox.Status>
          <BaseCombobox.Empty>{!loading && <div className={classes.empty}>{empty ?? labels.noResults}</div>}</BaseCombobox.Empty>
          <BaseCombobox.List className={classes.list} data-by-keys={byKeys ? "" : undefined}>
            {children}
          </BaseCombobox.List>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}) as <Option = ComboboxOption>(props: ComboboxContentProps<Option> & { ref?: ForwardedRef<HTMLDivElement> | undefined }) => ReactElement;

export interface ComboboxGroupProps<Option = ComboboxOption> extends Omit<BaseCombobox.Group.Props, "children" | "items"> {
  /** What the options in it have in common. */
  label?: ReactNode;
  items: readonly Option[];
  /** Draws an option of the group. */
  children: (item: Option, index: number) => ReactNode;
}

export const ComboboxGroup = forwardRef(function ComboboxGroup(
  { label, className, children, items, ...props }: ComboboxGroupProps<unknown>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const classes = combobox();
  return (
    <BaseCombobox.Group {...props} items={items} ref={ref} className={withClass(classes.group, className)}>
      {label && <BaseCombobox.GroupLabel className={classes.groupLabel}>{label}</BaseCombobox.GroupLabel>}
      <BaseCombobox.Collection>{children}</BaseCombobox.Collection>
    </BaseCombobox.Group>
  );
}) as <Option = ComboboxOption>(props: ComboboxGroupProps<Option> & { ref?: ForwardedRef<HTMLDivElement> | undefined }) => ReactElement;

export interface ComboboxItemProps extends Omit<BaseCombobox.Item.Props, "value"> {
  /** The `value` of the option. */
  value: string;
  /** One more line under the label. The field does not show it. */
  description?: ReactNode;
  prefixIcon?: ReactNode;
}

export const ComboboxItem = forwardRef<HTMLDivElement, ComboboxItemProps>(function ComboboxItem(
  { description, prefixIcon, className, children, ...props },
  ref,
) {
  const classes = combobox();
  return (
    <BaseCombobox.Item {...props} ref={ref} className={withClass(classes.item, className)}>
      <span className={classes.indicator} aria-hidden>
        <BaseCombobox.ItemIndicator render={<CheckIcon />} />
      </span>
      {prefixIcon && (
        <span className={classes.itemIcon} aria-hidden>
          {prefixIcon}
        </span>
      )}
      <span className={classes.itemText}>
        <span className={classes.itemLabel}>{children}</span>
        {description && <span className={classes.itemDescription}>{description}</span>}
      </span>
    </BaseCombobox.Item>
  );
});
