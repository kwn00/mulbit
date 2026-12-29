"use client";

import { NumberField } from "@base-ui/react/number-field";
import { type ComponentPropsWithRef, type CSSProperties, type FocusEvent, forwardRef, type KeyboardEvent, useRef } from "react";
import { flushSync } from "react-dom";
import {
  quantityPicker,
  type QuantityPickerSlot,
  type QuantityPickerVariants,
} from "../../generated/recipes/quantity-picker.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { MinusIcon, PlusIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { tenSteps } from "../../utils/steps.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { Field, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { useFieldValue } from "../field/use-field-value.ts";
import { useFingerSteps } from "./use-finger-steps.tsx";

export interface QuantityPickerProps
  extends Omit<
      NumberField.Root.Props,
      "className" | "style" | "render" | "children" | "value" | "defaultValue" | "onValueChange" | "allowOutOfRange" | keyof FieldProps
    >,
    FieldProps,
    QuantityPickerVariants {
  value?: number | undefined;
  /** @default `min` */
  defaultValue?: number | undefined;
  /** Called with the number on every change. It is always one between `min` and `max`. */
  onValueChange?: ((value: number, details: NumberField.Root.ChangeEventDetails) => void) | undefined;
  /** @default 0 */
  min?: number | undefined;
  max?: number | undefined;
  /** What a button and an arrow key add. A number that is typed need not be on a step. @default 1 */
  step?: number | "any" | undefined;
  /** What an arrow key adds together with Alt. @default step */
  smallStep?: number | undefined;
  /** What an arrow key adds together with Shift. @default ten steps, or the whole range if it is shorter */
  largeStep?: number | undefined;
  /** How the number is written. There are no fractions as long as `step`, `min` and the value are whole, unless this asks for them. */
  format?: Intl.NumberFormatOptions | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  /** Class names for the parts inside. `className` is for the field as a whole. */
  classNames?: Partial<Record<QuantityPickerSlot, string>> | undefined;
}

export const QuantityPicker = forwardRef<HTMLInputElement, QuantityPickerProps>(function QuantityPicker(
  {
    value, defaultValue, onValueChange, onValueCommitted, min = 0, max, step = 1, format, className, style, classNames,
    "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, ...props
  },
  ref,
) {
  const labels = useLabels();
  const [variants, others] = quantityPicker.split(props);
  const [fieldProps, rest] = splitFieldProps(others);
  warnWithoutName("QuantityPicker", fieldProps, { ...rest, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy });
  const classes = quantityPicker(variants);
  const pane = useGlass({ material: "regular", disabled: variants.variant !== "glass" });
  const node = useRef<HTMLInputElement>(null);
  const [number, setNumber] = useFieldValue(value, defaultValue ?? min, node);
  // Nobody buys one and a half of something that is sold in ones.
  const whole = [number, min, step].every(Number.isInteger) && format?.minimumFractionDigits === undefined;
  const writing = whole ? { maximumFractionDigits: 0, ...format } : format;
  const written = (each: number) => each.toLocaleString(rest.locale, writing).length;
  const digits = {
    "--mulbit-quantity-picker-longest": Math.max(2, written(number), written(min), max === undefined ? 0 : written(max)),
    "--mulbit-quantity-picker-written": written(number),
  } as CSSProperties;
  const slot = (name: QuantityPickerSlot) => cx(classes[name], classNames?.[name]);
  const steps = useFingerSteps(onValueCommitted);
  // The buttons go on by a press that is held, of which they hear also in a fieldset that is disabled.
  const [disabled, within] = useDisabled(fieldProps.disabled);
  /** What Base UI does with the input as the focus comes and goes. */
  const focus = useRef<Pick<ComponentPropsWithRef<"input">, "onFocus" | "onBlur">>({});
  /**
   * Base UI puts the number right as the focus leaves, and Enter sends it from within. So this is a way out and back, of
   * which neither the page nor the keyboard of a phone hears.
   */
  const settle = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter also ends the composition of a syllable. Safari only tells by the key code.
    if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
    const { onBlur, onFocus } = focus.current;
    const as = event as unknown as FocusEvent<HTMLInputElement>;
    flushSync(() => onBlur?.(as));
    onFocus?.(as);
  };

  return (
    <Field {...fieldProps} className={cx(slot("field"), className)} style={{ ...digits, ...style }}>
      <NumberField.Root
        {...(step === "any" ? {} : { smallStep: step, largeStep: tenSteps(step, max === undefined ? undefined : max - min) })}
        {...rest}
        ref={pane.ref}
        className={cx(pane.className, slot("root"))}
        required={fieldProps.required}
        min={min}
        max={max}
        step={step}
        format={writing}
        value={number}
        onValueChange={(next, details) => {
          // An empty input is somebody about to write another number. If they don't, the last one comes back.
          if (next === null) return details.cancel();
          // Too much of it is written, and it is still the number there is.
          if (next === number) return;
          onValueChange?.(next, details);
          if (details.isCanceled) return;
          setNumber(next);
          steps.changed();
        }}
        onValueCommitted={steps.commit}
      >
        <NumberField.Decrement {...steps.less} disabled={disabled} className={slot("button")} aria-label={labels.decrease}>
          <span className={slot("icon")} aria-hidden>
            <MinusIcon />
          </span>
        </NumberField.Decrement>
        <NumberField.Input
          ref={useMergedRefs<HTMLInputElement>(node, ref, within)}
          render={(props) => {
            focus.current = props;
            return <input {...props} />;
          }}
          onKeyDown={settle}
          className={slot("input")}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
          aria-roledescription={labels.numberField}
        />
        <NumberField.Increment {...steps.more} disabled={disabled} className={slot("button")} aria-label={labels.increase}>
          <span className={slot("icon")} aria-hidden>
            <PlusIcon />
          </span>
        </NumberField.Increment>
      </NumberField.Root>
    </Field>
  );
});
