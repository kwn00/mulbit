"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { type CSSProperties, type ForwardedRef, forwardRef, type ReactElement, type ReactNode, type Ref, useRef } from "react";
import { slider, type SliderVariants } from "../../generated/recipes/slider.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { tenSteps } from "../../utils/steps.ts";
import { Field, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { useFieldValue } from "../field/use-field-value.ts";

/** One value, or the lower and the upper end of a range. */
export type SliderValue = number | readonly [number, number];
type Reported<Value> = Value extends number ? number : [number, number];

export interface SliderMark {
  value: number;
  /** Below the track. While the thumb is there, a text also takes the place of the number where the value is written and read out. */
  label?: ReactNode;
}

export interface SliderProps<Value extends SliderValue = number>
  extends Omit<
      BaseSlider.Root.Props,
      | "value"
      | "defaultValue"
      | "onValueChange"
      | "onValueCommitted"
      | "orientation"
      | "thumbAlignment"
      | "render"
      | "children"
      | "className"
      | "style"
      | keyof FieldProps
    >,
    FieldProps,
    SliderVariants {
  /** A number, or `[from, to]` for a range with two thumbs. */
  value?: Value | undefined;
  /** @default min */
  defaultValue?: Value | undefined;
  /** Called all the time while a thumb moves. */
  onValueChange?: ((value: Reported<Value>, details: BaseSlider.Root.ChangeEventDetails) => void) | undefined;
  /** Called once when the thumb is let go, and after each key: the time to save. */
  onValueCommitted?: ((value: Reported<Value>, details: BaseSlider.Root.CommitEventDetails) => void) | undefined;
  /** @default 0 */
  min?: number | undefined;
  /** @default 100 */
  max?: number | undefined;
  /** @default 1 */
  step?: number | undefined;
  /** How far Shift with an arrow key, Page Up and Page Down go. @default ten steps, or the whole range if it is shorter */
  largeStep?: number | undefined;
  /** How the value is written and read out, such as `{ style: "percent" }`. */
  format?: Intl.NumberFormatOptions | undefined;
  /** Writes the value at the end of the label's line. @default false */
  showValue?: boolean | undefined;
  /** Points on the track worth finding again. */
  marks?: readonly SliderMark[] | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** From this many steps on a drag feels continuous. With fewer the thumb glides from one to the next. */
const CONTINUOUS = 24;

function Thumb({ className, ...props }: BaseSlider.Thumb.Props & { className: string }) {
  const pane = useGlass({ material: "clear", elevation: "flat" });
  return <BaseSlider.Thumb {...props} ref={pane.ref} className={cx(pane.className, className)} />;
}

/** `ref` is the part that is pressed and dragged. */
export const Slider = forwardRef(function Slider(
  { className, style, showValue, marks, ...props }: SliderProps<SliderValue>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const labels = useLabels();
  const [variants, others] = slider.split(props);
  const [fieldProps, input] = splitFieldProps(others);
  warnWithoutName("Slider", fieldProps, input);
  const { label } = fieldProps;
  const { "aria-label": ariaLabel, "aria-describedby": describedBy, value, defaultValue, onValueChange, onValueCommitted, ...rest } = input;
  const classes = slider(variants);
  const { min = 0, max = 100, step = 1, largeStep = tenSteps(step, max - min) } = rest;
  const node = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useFieldValue<SliderValue>(value, defaultValue ?? min, node);
  const range = Array.isArray(current);
  const stepped = (max - min) / step <= CONTINUOUS ? "" : undefined;
  const name = ariaLabel ?? (typeof label === "string" ? label : undefined);
  const at = (value: number) => `${((value - min) / (max - min)) * 100}%`;
  const readOut = (written: string, value: number) => {
    const mark = marks?.find((each) => each.value === value)?.label;
    return typeof mark === "string" ? mark : written;
  };
  const thumb = { className: classes.thumb, getAriaValueText: readOut, "aria-describedby": describedBy, "data-stepped": stepped };
  return (
    <Field {...fieldProps} className={cx(classes.field, className)} style={style} group>
      <BaseSlider.Root
        {...rest}
        largeStep={largeStep}
        value={current}
        onValueChange={(next, details) => {
          (onValueChange as BaseSlider.Root.Props["onValueChange"])?.(next, details);
          if (!details.isCanceled) setCurrent(next as SliderValue);
        }}
        onValueCommitted={onValueCommitted as BaseSlider.Root.Props["onValueCommitted"]}
        aria-label={range ? ariaLabel : undefined}
        className={classes.root}
      >
        {showValue && (
          <BaseSlider.Value className={classes.value}>
            {(written, values) => written.map((each, index) => readOut(each, values[index]!)).join(" – ")}
          </BaseSlider.Value>
        )}
        <BaseSlider.Control ref={useMergedRefs(node, ref)} className={classes.control}>
          <BaseSlider.Track className={classes.track}>
            {/* Under the coloured part, which covers those that are reached. */}
            {marks?.map((mark) => (
              <span key={mark.value} className={classes.mark} style={{ insetInlineStart: at(mark.value) }} />
            ))}
            <BaseSlider.Indicator className={classes.range} data-range={range ? "" : undefined} data-stepped={stepped} />
            {range ? (
              [labels.minimum, labels.maximum].map((end, index) => (
                <Thumb key={end} {...thumb} index={index} aria-label={name ? `${name} ${end}` : end} />
              ))
            ) : (
              <Thumb {...thumb} aria-label={ariaLabel} />
            )}
          </BaseSlider.Track>
          {marks?.some((mark) => mark.label) && (
            <div className={classes.markLabels} aria-hidden>
              {marks.map((mark) => (
                <span
                  key={mark.value}
                  className={classes.markLabel}
                  data-edge={mark.value <= min ? "start" : mark.value >= max ? "end" : undefined}
                  style={mark.value > min && mark.value < max ? { insetInlineStart: at(mark.value) } : undefined}
                >
                  {mark.label}
                </span>
              ))}
            </div>
          )}
        </BaseSlider.Control>
      </BaseSlider.Root>
    </Field>
  );
}) as <Value extends SliderValue = number>(
  props: SliderProps<Value> & { ref?: Ref<HTMLDivElement> | undefined },
) => ReactElement;
