"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { type ComponentProps, type CSSProperties, type ForwardedRef, forwardRef, type ReactElement, type ReactNode, type Ref, useRef, useState } from "react";
import { slider, type SliderVariants } from "../../generated/recipes/slider.ts";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { tenSteps } from "../../utils/steps.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { Field, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { useFieldValue } from "../field/use-field-value.ts";
import { grabs, isBeside, useSliderDrops } from "./use-slider-drops.ts";
import { useSliderTouch } from "./use-slider-touch.ts";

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
  const { min = 0, step = 1 } = rest;
  // Nothing to choose from yet, such as in a song whose length is still to come: it waits at its start.
  const empty = rest.max !== undefined && rest.max <= min;
  const max = empty ? min + step : (rest.max ?? 100);
  const { largeStep = tenSteps(step, max - min) } = rest;
  const node = useRef<HTMLDivElement>(null);
  const [given, setCurrent] = useFieldValue<SliderValue>(value, defaultValue ?? min, node);
  const range = Array.isArray(given);
  const current = !empty ? given : range ? ([min, min] as const) : min;
  const values = Array.isArray(current) ? (current as readonly number[]) : [current as number];
  const shares = values.map((value) => Math.min(1, Math.max(0, (value - min) / (max - min))));
  const share = step / (max - min);
  const [drawn, drops] = useSliderDrops({ values: shares, step: share, apart: share * (rest.minStepsBetweenValues ?? 0) });
  const [sliding, setSliding] = useState(false);
  // In a fieldset the browser turns off the inputs of the thumbs, and not what a pointer does to the slider.
  const [disabled, within] = useDisabled(fieldProps.disabled);
  const looks = disabled && { "data-disabled": "" };
  const { ref: touch, ...told } = useSliderTouch({
    value: current,
    change(next, details) {
      if (disabled) return details.cancel();
      (onValueChange as BaseSlider.Root.Props["onValueChange"])?.(next, details);
      if (details.isCanceled) return;
      setCurrent(next as SliderValue);
      setSliding(details.reason === "drag" || details.reason === "track-press");
      // Thumbs that have changed places in the frame of the press: the slider gives the focus to the one that was pressed
      // after that. In the next step of the same frame it goes to the one that slides, unless the page has given it to
      // something else.
      const slides = range && details.reason === "drag" ? node.current?.querySelectorAll("input")[details.activeThumbIndex] : undefined;
      if (slides)
        requestAnimationFrame(() => {
          const at = slides.ownerDocument.activeElement;
          if (at !== slides && (at === slides.ownerDocument.body || node.current?.contains(at))) slides.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
        });
    },
    commit(next, details) {
      setSliding(false);
      (onValueCommitted as BaseSlider.Root.Props["onValueCommitted"])?.(next, details);
    },
    drops,
  });
  const pressed = useMergedRefs<HTMLDivElement>(node, ref, within, touch, drawn);
  const name = ariaLabel ?? (typeof label === "string" ? label : undefined);
  const at = (value: number) => `${((value - min) / (max - min)) * 100}%`;
  const readOut = (written: string, value: number) => {
    const mark = marks?.find((each) => each.value === value)?.label;
    return typeof mark === "string" ? mark : written;
  };
  const thumb = {
    className: classes.thumb,
    getAriaValueText: readOut,
    "aria-describedby": describedBy,
    "data-drop": "",
    // A sheet around it leaves a finger alone that goes to the side.
    "data-base-ui-swipe-ignore": "x",
    onPointerDown(event) {
      if (!grabs(event, event.currentTarget) || drops.isOther(event)) event.preventBaseUIHandler();
    },
    children: (
      <>
        <span className={classes.lens} />
        <span className={classes.reach} />
      </>
    ),
  } satisfies ComponentProps<typeof BaseSlider.Thumb> & Record<`data-${string}`, string>;
  /** Where a thumb is, and how far the other one is from it. Whichever was used last lies on top, so what either can be taken by ends in the middle. */
  const place = (index: number) => ({ "--mulbit-slider-at": shares[index], ...(range && { [`--mulbit-slider-${index ? "below" : "above"}`]: shares[1]! - shares[0]! || 1 }) }) as CSSProperties;
  return (
    <Field {...fieldProps} className={cx(classes.field, className)} style={style} group>
      <BaseSlider.Root
        {...rest}
        max={max}
        largeStep={largeStep}
        disabled={empty}
        value={current}
        {...told}
        // Two in the same place are drawn apart, to either side. Otherwise the one that lies on top would go, and take the
        // other along to one of them.
        thumbCollisionBehavior={range && !sliding && values[0] === values[1] ? "swap" : rest.thumbCollisionBehavior}
        aria-label={range ? ariaLabel : undefined}
        className={classes.root}
      >
        {showValue && (
          <BaseSlider.Value {...looks} className={classes.value}>
            {(written, values) => written.map((each, index) => readOut(each, values[index]!)).join(" – ")}
          </BaseSlider.Value>
        )}
        <BaseSlider.Control
          {...looks}
          className={classes.control}
          // Base UI must not hear of a finger beside the thumbs. It also listens to what it is given as the control, and
          // that is the track: nothing of it but the thumbs can be touched.
          render={({ ref: base, onPointerDown: press, ...control }) => (
            <div {...control} ref={pressed} onPointerDown={(event) => disabled || isBeside(event) || drops.isOther(event) || press?.(event)}>
              <BaseSlider.Track {...looks} ref={base as Ref<HTMLDivElement>} className={classes.track}>
                {/* Under the coloured part, which covers those that are reached. */}
                {marks?.map((mark) => (
                  <span key={mark.value} className={classes.mark} style={{ insetInlineStart: at(mark.value) }} />
                ))}
                <BaseSlider.Indicator className={classes.range} data-range={range ? "" : undefined} data-slider-range="" />
                {range ? (
                  [labels.minimum, labels.maximum].map((end, index) => (
                    <BaseSlider.Thumb key={end} {...thumb} index={index} aria-label={name ? `${name} ${end}` : end} style={place(index)} />
                  ))
                ) : (
                  <BaseSlider.Thumb {...thumb} aria-label={ariaLabel} style={place(0)} />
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
            </div>
          )}
        />
      </BaseSlider.Root>
    </Field>
  );
}) as <Value extends SliderValue = number>(
  props: SliderProps<Value> & { ref?: Ref<HTMLDivElement> | undefined },
) => ReactElement;
