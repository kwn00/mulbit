"use client";

import type { Select as BaseSelect } from "@base-ui/react/select";
import { forwardRef, type ReactNode, useEffect, useMemo, useRef } from "react";
import { select } from "../../generated/recipes/select.ts";
import { useLabels } from "../../labels.tsx";
import { useMergedRefs } from "../../utils/refs.ts";
import { Field, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { useFieldValue } from "../field/use-field-value.ts";
import { SelectContent, SelectGroup, SelectItem, SelectRoot, SelectTrigger, type SelectTriggerProps } from "./select.tsx";

export interface SelectOption {
  value: string;
  label: ReactNode;
  /** One more line under the label. */
  description?: ReactNode;
  prefixIcon?: ReactNode;
  disabled?: boolean | undefined;
  /** The title it is listed under, together with the others of the same group. */
  group?: string | undefined;
}

export interface SelectFieldProps
  extends Omit<SelectTriggerProps, "className" | "style" | "children" | "render" | "value" | "defaultValue" | "nativeButton" | keyof FieldProps>,
    FieldProps {
  options: readonly SelectOption[];
  /** The value of the chosen option. `""` is none. */
  value?: string | undefined;
  defaultValue?: string | undefined;
  /** Called with the value of the option that was chosen. */
  onValueChange?: ((value: string, details: BaseSelect.Root.ChangeEventDetails) => void) | undefined;
  /** Can be opened and is part of the form, but another option cannot be chosen. */
  readOnly?: boolean | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
}

/** Groups in the order in which they first come up. Options without one stay in their places between them. */
function grouped(options: readonly SelectOption[]): Array<{ label: string | undefined; options: SelectOption[] }> {
  const groups: Array<{ label: string | undefined; options: SelectOption[] }> = [];
  for (const option of options) {
    const last = groups[groups.length - 1];
    const group = option.group ? groups.find((each) => each.label === option.group) : last?.label ? undefined : last;
    if (group) group.options.push(option);
    else groups.push({ label: option.group, options: [option] });
  }
  return groups;
}

/** A field to choose one of several options in a list. For anything it cannot do there are the parts of `Select`. */
export const SelectField = forwardRef<HTMLButtonElement, SelectFieldProps>(function SelectField(
  { options, value, defaultValue = "", onValueChange, readOnly, form, className, style, ...props },
  ref,
) {
  const labels = useLabels();
  const [fieldProps, rest] = splitFieldProps(props);
  warnWithoutName("SelectField", fieldProps, rest);
  const node = useRef<HTMLButtonElement>(null);
  const [chosen, setChosen] = useFieldValue(value, defaultValue, node);
  const classes = select();
  // An option that was chosen and is taken away is not sent any more. One that is still to come is waited for.
  const known = options.some((option) => option.value === chosen);
  const last = useRef<string>(undefined);
  useEffect(() => {
    if (known) last.current = chosen;
    else if (chosen && options.length && last.current === chosen) setChosen("");
  }, [known, chosen, options.length, setChosen]);
  const groups = useMemo(() => grouped(options), [options]);
  const item = ({ label, group: _, ...option }: SelectOption) => (
    <SelectItem key={option.value} {...option}>
      {label}
    </SelectItem>
  );
  return (
    <Field {...fieldProps} className={className} style={style} group>
      <SelectRoot<string>
        items={options as SelectOption[]}
        value={chosen}
        onValueChange={(next, details) => {
          onValueChange?.(next ?? "", details);
          if (!details.isCanceled) setChosen(next ?? "");
        }}
        required={fieldProps.required}
        readOnly={readOnly}
        form={form}
      >
        <SelectTrigger {...rest} ref={useMergedRefs(node, ref)} form={form}>
          {/* An option of its own for "none" is shown like any other, and a value without an option not at all. */}
          {() => options.find((option) => option.value === chosen)?.label}
        </SelectTrigger>
        <SelectContent>
          {groups.length === 0 && <div className={classes.empty}>{labels.noResults}</div>}
          {groups.map((group, index) =>
            groups.length === 1 && !group.label ? (
              group.options.map(item)
            ) : (
              <SelectGroup key={group.label ?? index} label={group.label}>
                {group.options.map(item)}
              </SelectGroup>
            ),
          )}
        </SelectContent>
      </SelectRoot>
    </Field>
  );
});
