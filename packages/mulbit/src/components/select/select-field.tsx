"use client";

import type { Select as BaseSelect } from "@base-ui/react/select";
import { forwardRef, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { select } from "../../generated/recipes/select.ts";
import { useLabels } from "../../labels.tsx";
import { detailsOf } from "../../utils/event-details.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { Field, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { grouped } from "../field/grouped.ts";
import { useFieldValue } from "../field/use-field-value.ts";
import { SelectContent, SelectGroup, SelectItem, SelectRoot, SelectTrigger, type SelectTriggerProps } from "./select.tsx";

const useIsoLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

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
  /** Called with the value of the option that was chosen, and with `""` when that option is taken away. */
  onValueChange?: ((value: string, details: BaseSelect.Root.ChangeEventDetails) => void) | undefined;
  /** Can be opened and is part of the form, but another option cannot be chosen. */
  readOnly?: boolean | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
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
  const change = (next: string, details: BaseSelect.Root.ChangeEventDetails) => {
    onValueChange?.(next, details);
    if (!details.isCanceled) setChosen(next);
  };
  // An option that was chosen and is taken away is not sent any more. One that is still to come is waited for, also
  // while the list is empty because it is loaded again.
  const known = options.some((option) => option.value === chosen);
  /** The values that have had an option while they were chosen. */
  const had = useRef(new Set<string>());
  useEffect(() => {
    const gone = !known && !!chosen && !!options.length && had.current.has(chosen);
    // Its own value goes back to the first one with the form, and that may have lost its option long ago. A page may set
    // one whose options are still to come, so there only the last one counts. It is told once, also when it does not follow.
    if (value !== undefined && (known || gone)) had.current.clear();
    if (known) had.current.add(chosen);
    if (gone) change("", detailsOf(new Event("base-ui")));
  }, [known, chosen, options.length]);
  // Once the list has been there, Base UI has a rule of its own: a value whose option goes is changed to the first value
  // there was, or to none. That comes while other options are drawn, before the effect below. A choice comes after it.
  const drawn = useRef(options);
  useIsoLayoutEffect(() => void (drawn.current = options));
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
        onValueChange={(next, details) => (drawn.current === options ? change(next ?? "", details) : details.cancel())}
        disabled={fieldProps.disabled}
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
