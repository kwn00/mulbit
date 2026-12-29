"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { createContext, type CSSProperties, forwardRef, type ReactNode, useContext, useId, useRef } from "react";
import { radioGroup, type RadioGroupSlot, type RadioGroupVariants } from "../../generated/recipes/radio-group.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { Field, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { useFieldValue, useKeptChecks } from "../field/use-field-value.ts";

const Classes = createContext<Record<RadioGroupSlot, string>>(radioGroup());

export interface RadioGroupProps
  extends Omit<BaseRadioGroup.Props<string>, "onValueChange" | "render" | "className" | "style" | keyof FieldProps>,
    FieldProps,
    RadioGroupVariants {
  /** Called with the value of the chosen item. */
  onValueChange?: ((value: string, details: BaseRadioGroup.ChangeEventDetails) => void) | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { className, style, children, ...props },
  ref,
) {
  const [variants, others] = radioGroup.split(props);
  const [fieldProps, rest] = splitFieldProps(others);
  warnWithoutName("RadioGroup", fieldProps, rest);
  const classes = radioGroup(variants);
  const { value, defaultValue = null, onValueChange } = rest;
  const node = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useFieldValue<string | null>(value, defaultValue, node);
  useKeptChecks(node, chosen);
  const [disabled, within] = useDisabled(fieldProps.disabled);
  return (
    <Classes.Provider value={classes}>
      <Field {...fieldProps} disabled={disabled} className={className} style={style} group>
        <BaseRadioGroup<string | null>
          {...(rest as BaseRadioGroup.Props<string | null>)}
          ref={useMergedRefs<HTMLDivElement>(node, ref, within)}
          required={fieldProps.required}
          className={classes.root}
          value={chosen}
          onValueChange={(next, details) => {
            onValueChange?.(next!, details);
            if (!details.isCanceled) setChosen(next);
          }}
        >
          {children}
        </BaseRadioGroup>
      </Field>
    </Classes.Provider>
  );
});

export interface RadioGroupItemProps extends Omit<Radio.Root.Props<string>, "render" | "children" | "className" | "style"> {
  value: string;
  /** Without one the item needs an `aria-label`. */
  label?: ReactNode;
  description?: ReactNode;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export const RadioGroupItem = forwardRef<HTMLElement, RadioGroupItemProps>(function RadioGroupItem(
  { label, description, className, style, hidden, ...props },
  ref,
) {
  const classes = useContext(Classes);
  const id = useId();
  const [disabled, within] = useDisabled(props.disabled);
  const Row = label || description ? "label" : "span";
  return (
    // Keeps the item apart from the label and the id that belong to the group.
    <BaseField.Item render={<Row />} className={cx(classes.item, className)} style={style} hidden={hidden}>
      <Radio.Root
        aria-labelledby={label && !props["aria-label"] ? `${id}-label` : undefined}
        aria-describedby={description ? `${id}-description` : undefined}
        {...props}
        disabled={disabled}
        ref={useMergedRefs<HTMLElement>(ref, within)}
        className={classes.control}
      >
        <Radio.Indicator keepMounted className={classes.dot} />
      </Radio.Root>
      {(label || description) && (
        <span className={classes.text}>
          {label && (
            <span className={classes.label} id={`${id}-label`}>
              {label}
            </span>
          )}
          {description && (
            <span className={classes.description} id={`${id}-description`}>
              {description}
            </span>
          )}
        </span>
      )}
    </BaseField.Item>
  );
});
