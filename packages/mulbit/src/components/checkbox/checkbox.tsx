"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { createContext, type CSSProperties, forwardRef, type ReactNode, useContext, useId, useMemo, useRef } from "react";
import { checkbox, type CheckboxVariants } from "../../generated/recipes/checkbox.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { Field, FieldPart, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { useChecked, useFieldValue, useKeptChecks } from "../field/use-field-value.ts";

const NONE: string[] = [];
const Group = createContext<Pick<CheckboxVariants, "size" | "tone">>({});

export interface CheckboxProps
  extends Omit<BaseCheckbox.Root.Props, "render" | "children" | "className" | "style" | "parent" | "indeterminate">,
    Omit<CheckboxVariants, "orientation"> {
  /** What is agreed to or chosen. Without one the checkbox needs an `aria-label`. */
  label?: ReactNode;
  description?: ReactNode;
  /** Neither on nor off: some of what it stands for is chosen. @default false */
  indeterminate?: boolean | undefined;
  /** In a group with `allValues`: chooses all of them or none, and shows when only some are. @default false */
  parent?: boolean | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export const Checkbox = forwardRef<HTMLElement, CheckboxProps>(function Checkbox(
  { label, description, className, style, hidden, ...props },
  ref,
) {
  const [variants, rest] = checkbox.split(props);
  const group = useContext(Group);
  const classes = checkbox({ size: variants.size ?? group.size, tone: variants.tone ?? group.tone });
  const checked = useChecked(rest);
  const [disabled, within] = useDisabled(rest.disabled);
  const id = useId();
  const alone = !label && !description;
  const control = (
    <BaseCheckbox.Root
      // Its own label comes before that of a field or a group around it, and the description is no part of the name.
      aria-labelledby={label && !rest["aria-label"] ? `${id}-label` : undefined}
      aria-describedby={description ? `${id}-description` : undefined}
      {...rest}
      {...checked}
      disabled={disabled}
      ref={useMergedRefs<HTMLElement>(ref, within)}
      className={cx(classes.control, alone && className)}
      style={alone ? style : undefined}
      hidden={alone ? hidden : undefined}
    >
      <BaseCheckbox.Indicator
        keepMounted
        render={
          <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path className={classes.check} pathLength={1} d="M6.3 11.5l3.2 3.2 6.2-7" />
            <path className={classes.dash} pathLength={1} d="M6.75 11h8.5" />
          </svg>
        }
        className={classes.mark}
      />
    </BaseCheckbox.Root>
  );
  if (alone) return control;
  return (
    <label className={cx(classes.root, className)} style={style} hidden={hidden}>
      <FieldPart>{control}</FieldPart>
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
    </label>
  );
});

export interface CheckboxGroupProps
  extends Omit<BaseCheckboxGroup.Props, "render" | "className" | "style" | keyof FieldProps>,
    FieldProps,
    CheckboxVariants {
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** Several checkboxes with one label and one value: the list of the `value`s that are chosen. */
export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(
  { className, style, children, ...props },
  ref,
) {
  const [variants, others] = checkbox.split(props);
  const [fieldProps, rest] = splitFieldProps(others);
  warnWithoutName("CheckboxGroup", fieldProps, rest);
  const { size, tone } = variants;
  const { value, defaultValue = NONE, onValueChange } = rest;
  const node = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useFieldValue(value, defaultValue, node);
  useKeptChecks(node, chosen);
  const [disabled, within] = useDisabled(fieldProps.disabled);
  return (
    <Field {...fieldProps} disabled={disabled} className={className} style={style} group>
      <BaseCheckboxGroup
        {...rest}
        ref={useMergedRefs<HTMLDivElement>(node, ref, within)}
        className={checkbox(variants).group}
        value={chosen}
        onValueChange={(next, details) => {
          onValueChange?.(next, details);
          if (!details.isCanceled) setChosen(next);
        }}
      >
        <Group.Provider value={useMemo(() => ({ size, tone }), [size, tone])}>{children}</Group.Provider>
      </BaseCheckboxGroup>
    </Field>
  );
});
