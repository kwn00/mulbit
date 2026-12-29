"use client";

import type { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { type CSSProperties, type ForwardedRef, forwardRef, type ReactElement, type ReactNode, useMemo, useRef } from "react";
import { useMergedRefs } from "../../utils/refs.ts";
import { Field, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { grouped } from "../field/grouped.ts";
import { useFieldValue } from "../field/use-field-value.ts";
import { ComboboxContent, ComboboxGroup, ComboboxInput, type ComboboxInputProps, ComboboxItem, type ComboboxOption, type ComboboxOptionGroup, ComboboxRoot } from "./combobox.tsx";

export interface ComboboxFieldOption extends ComboboxOption {
  /** One more line under the label. */
  description?: ReactNode;
  prefixIcon?: ReactNode;
  disabled?: boolean | undefined;
  /** The title it is listed under, together with the others of the same group. */
  group?: string | undefined;
}

export interface ComboboxFieldProps<Multiple extends boolean = false>
  extends Omit<ComboboxInputProps, "value" | "defaultValue" | "onChange" | "children" | "readOnly" | "multiple" | "list" | "form" | keyof FieldProps>,
    FieldProps {
  options: readonly ComboboxFieldOption[];
  /** Several can be chosen. Each is a chip in the field, and `value` is a list. @default false */
  multiple?: Multiple | undefined;
  /** The value of the chosen option. `""` is none. With `multiple` a list of them. */
  value?: (Multiple extends true ? readonly string[] : string) | undefined;
  defaultValue?: (Multiple extends true ? readonly string[] : string) | undefined;
  /** Called with the value of the option that was chosen, or with all of them. */
  onValueChange?: ((value: Multiple extends true ? string[] : string, details: BaseCombobox.Root.ChangeEventDetails) => void) | undefined;
  /** Whether an option belongs in the list for what was typed. `null` shows all `options`, as they come from a server that has searched already. @default by label and keywords */
  filter?: ((option: ComboboxFieldOption, query: string) => boolean) | null | undefined;
  /** Called with what is typed at every key, also within a Korean syllable, and with `""` when the search is over. */
  onQueryChange?: ((query: string) => void) | undefined;
  /** The options are on their way. Until they are there, Enter neither chooses one nor sends the form. */
  loading?: boolean | undefined;
  /** What is said when nothing was found. @default "결과가 없어요" */
  empty?: ReactNode;
  /** Can be opened and is part of the form, but nothing else can be chosen. */
  readOnly?: boolean | undefined;
  /** The `id` of the form it belongs to, where it is not inside of it. */
  form?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** A field to find an option in a long list by typing. For anything it cannot do there are the parts of `Combobox`. */
export const ComboboxField = forwardRef(function ComboboxField(
  { options, multiple, value, defaultValue, onValueChange, filter, onQueryChange, loading, empty, readOnly, id, form, className, style, ...props }: ComboboxFieldProps<boolean>,
  ref: ForwardedRef<HTMLInputElement>,
) {
  const [fieldProps, rest] = splitFieldProps(props);
  warnWithoutName("ComboboxField", fieldProps, { ...rest, id });
  const node = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useFieldValue<string | readonly string[]>(value, defaultValue ?? (multiple ? [] : ""), node);
  const items = useMemo(() => {
    const groups = grouped(options);
    return groups.length > 1 || groups[0]?.label ? groups.map(({ label, options }) => ({ label, items: options })) : options;
  }, [options]);
  const item = ({ value, label, description, prefixIcon, disabled }: ComboboxFieldOption) => (
    <ComboboxItem key={value} value={value} description={description} prefixIcon={prefixIcon} disabled={disabled}>
      {label}
    </ComboboxItem>
  );
  const shared = { id, items, filter, onQueryChange, readOnly, form, disabled: fieldProps.disabled, required: fieldProps.required };
  const changed = (next: string | string[] | null, details: BaseCombobox.Root.ChangeEventDetails) => {
    onValueChange?.(next ?? "", details);
    if (!details.isCanceled) setChosen(next ?? "");
  };
  const parts = (
    <>
      <ComboboxInput {...rest} form={form} ref={useMergedRefs(node, ref)} />
      <ComboboxContent<ComboboxFieldOption | ComboboxOptionGroup<ComboboxFieldOption>> loading={loading} empty={empty}>
        {(each, index) =>
          "items" in each ? (
            <ComboboxGroup key={String(each.label ?? index)} label={each.label} items={each.items}>
              {item}
            </ComboboxGroup>
          ) : (
            item(each)
          )
        }
      </ComboboxContent>
    </>
  );
  return (
    <Field {...fieldProps} className={className} style={style}>
      {multiple ? (
        <ComboboxRoot<ComboboxFieldOption, true> {...shared} multiple value={chosen as readonly string[]} onValueChange={changed}>
          {parts}
        </ComboboxRoot>
      ) : (
        <ComboboxRoot<ComboboxFieldOption> {...shared} value={(chosen as string) || null} onValueChange={changed}>
          {parts}
        </ComboboxRoot>
      )}
    </Field>
  );
}) as <Multiple extends boolean = false>(props: ComboboxFieldProps<Multiple> & { ref?: ForwardedRef<HTMLInputElement> | undefined }) => ReactElement;
