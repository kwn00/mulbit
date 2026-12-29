"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { type CSSProperties, type ForwardedRef, forwardRef, type ReactElement, type ReactNode, type RefObject, useMemo, useRef, useState } from "react";
import { dateField } from "../../generated/recipes/date-field.ts";
import { select, type SelectVariants } from "../../generated/recipes/select.ts";
import { visuallyHidden } from "../../generated/recipes/visually-hidden.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { CalendarIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx } from "../../utils/class-name.ts";
import { dayFormat, directionOf } from "../../utils/days.ts";
import { keepBlur } from "../../utils/keep-blur.ts";
import { useInLayer } from "../../utils/layers.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { useAnchor, usePopOut } from "../../utils/use-pop-out.ts";
import { useReturnFocus } from "../../utils/use-return-focus.ts";
import { useSoftEdges } from "../../utils/use-soft-edges.ts";
import { Calendar, type CalendarDays, type CalendarValue, endsOf } from "../calendar/calendar.tsx";
import { Field, FieldControl, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { useFieldValue } from "../field/use-field-value.ts";

export interface DateFieldProps<Range extends boolean = false> extends CalendarDays, FieldProps, SelectVariants {
  /** Two days are chosen, and with them all between. @default false */
  range?: Range | undefined;
  /** The chosen day as "2026-03-14", or `""`. With `range` the first and the last as `["2026-03-14", "2026-03-16"]`. */
  value?: (Range extends true ? readonly [string, string] : string) | undefined;
  defaultValue?: (Range extends true ? readonly [string, string] : string) | undefined;
  /** Called when a day is chosen, and with `range` once both are. */
  onValueChange?: ((value: Range extends true ? [string, string] : string) => void) | undefined;
  /** The month that is seen first while nothing is chosen, as "2026-03". @default this month */
  defaultMonth?: string | undefined;
  /** Seen while nothing is chosen. It cannot stand in for a label. */
  placeholder?: ReactNode;
  prefixIcon?: ReactNode;
  /** How the day is written. @default a long date */
  format?: Intl.DateTimeFormatOptions | undefined;
  /** A button under the days that takes back what was chosen. @default false */
  clearable?: boolean | undefined;
  /** Can be opened and is part of the form, but nothing else can be chosen. @default false */
  readOnly?: boolean | undefined;
  /** The `id` of the form it belongs to, where it is not inside of it. */
  form?: string | undefined;
  id?: string | undefined;
  "aria-label"?: string | undefined;
  "aria-labelledby"?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** In a window lower than this, such as that of a phone on its side, there may be no room for two weeks above or below the field. The calendar then lies over it. */
const LOW = 480;
const DAY = { year: "numeric", month: "long", day: "numeric" } as const;

/** A field that opens a calendar to choose a day from, or a range of days. `ref` is the button. */
export const DateField = forwardRef(function DateField(
  {
    range = false, value, defaultValue, onValueChange, defaultMonth, placeholder, prefixIcon, format, clearable, readOnly, form,
    min, max, isDateDisabled, weekStartsOn, locale: givenLocale, className, style, ...props
  }: DateFieldProps<boolean>,
  ref: ForwardedRef<HTMLButtonElement>,
) {
  const labels = useLabels();
  const locale = givenLocale ?? labels.locale;
  const [variants, others] = select.split(props);
  const [fieldProps, rest] = splitFieldProps(others);
  warnWithoutName("DateField", fieldProps, rest);
  const looks = select(variants);
  const classes = dateField({ size: variants.size });
  const box = useGlass({ material: "regular", disabled: variants.variant !== "glass" });
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const days = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState(false);
  const show = () => {
    setOver(window.innerHeight < LOW);
    setOpen(true);
  };
  const none: CalendarValue = range ? ["", ""] : "";
  const [chosen, setChosen] = useFieldValue<CalendarValue>(value, defaultValue ?? none, input);
  const [from, to] = endsOf(chosen);
  const { name, required } = fieldProps;
  const [disabled, within] = useDisabled(fieldProps.disabled);

  // `format` is most often written on the spot, and is a new object each time.
  const wanted = JSON.stringify(format ?? (range ? DAY : { ...DAY, weekday: "long" }));
  const write = useMemo(() => dayFormat(locale, JSON.parse(wanted) as Intl.DateTimeFormatOptions), [locale, wanted]);
  const [written, end = ""] = !from ? [] : from === to ? [write.of(from)] : write.between(from, to);

  const change = (next: CalendarValue) => {
    (onValueChange as ((value: CalendarValue) => void) | undefined)?.(next);
    setChosen(next);
    setOpen(false);
  };
  const pane = useGlass({ material: "thick", elevation: "floating" });
  const popOut = usePopOut();
  const { anchor, anchorRef } = useAnchor();
  const edges = useSoftEdges();
  const calendar = { range, value: chosen, onValueChange: change, defaultMonth: from ? undefined : defaultMonth, min, max, isDateDisabled, weekStartsOn, locale, readOnly: readOnly || disabled } as object;

  return (
    <Field {...fieldProps} className={className} style={style}>
      <BasePopover.Root open={open} onOpenChange={(next) => (next ? show() : setOpen(false))}>
        <FieldControl
          {...rest}
          ref={useMergedRefs<HTMLElement>(ref as ForwardedRef<HTMLElement>, trigger as RefObject<HTMLElement | null>, within, box.ref)}
          // The field is told what it has. What is sent is in the input below.
          value={from && `${from} ${to}`}
          name={undefined}
          required={undefined}
          role="combobox"
          aria-required={required || undefined}
          aria-readonly={readOnly || undefined}
          className={cx(box.className, looks.trigger, classes.trigger)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            show();
          }}
          render={<BasePopover.Trigger data-readonly={readOnly ? "" : undefined} />}
        >
          {prefixIcon && (
            <span className={looks.prefixIcon} aria-hidden>
              {prefixIcon}
            </span>
          )}
          {/* Servers and browsers do not always agree on the spaces in a date. */}
          <span className={cx(looks.value, classes.value, !written && looks.placeholder)} data-all={written && `${written}${end}`} suppressHydrationWarning>
            {written ? (
              <span dir={directionOf(`${written}${end}`)} suppressHydrationWarning>
                {written}
                {/* A line ends before all of it, and not within it. */}
                {end && (
                  <span style={{ display: "inline-block" }} suppressHydrationWarning>
                    {end}
                  </span>
                )}
              </span>
            ) : (
              placeholder || "\u00a0"
            )}
          </span>
          {/* The arrow of a `Select` turns round when it is open. */}
          <CalendarIcon className={looks.icon} style={{ rotate: "none" }} />
        </FieldControl>
        <BasePopover.Portal {...useScopedTheme()}>
          <BasePopover.Positioner className={classes.positioner} anchor={anchor} side="bottom" align="start" sideOffset={8} collisionPadding={12} collisionAvoidance={{ side: over ? "shift" : "flip" }}>
            <BasePopover.Popup
              ref={useMergedRefs<HTMLDivElement>(pane.ref, anchorRef, popOut, useReturnFocus(false), useInLayer())}
              className={cx(pane.className, classes.popup)}
              onBlur={keepBlur}
              aria-label={typeof fieldProps.label === "string" ? fieldProps.label : (rest["aria-label"] ?? labels.calendar)}
              initialFocus={() => days.current?.querySelector<HTMLElement>('[data-day][tabindex="0"]')}
            >
              <div className={classes.content}>
                <div ref={edges} className={classes.body}>
                  <Calendar {...calendar} ref={days} />
                </div>
                {clearable && !readOnly && from && (
                  <div className={classes.footer}>
                    <button type="button" className={classes.clear} aria-disabled={disabled || undefined} onClick={() => disabled || change(none)}>
                      {labels.clear}
                    </button>
                  </div>
                )}
              </div>
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
      {/* As an input that can be seen it takes part in the browser's own check of what is required. */}
      {(name || required) &&
        (range ? [from, to] : [from]).map((each, i) => (
          <input
            key={i}
            ref={i ? undefined : input}
            className={visuallyHidden()}
            aria-hidden
            tabIndex={-1}
            autoComplete="off"
            name={name}
            form={form}
            required={required}
            disabled={fieldProps.disabled}
            value={each}
            onChange={() => {}}
            onFocus={() => trigger.current?.focus()}
          />
        ))}
    </Field>
  );
}) as <Range extends boolean = false>(props: DateFieldProps<Range> & { ref?: ForwardedRef<HTMLButtonElement> | undefined }) => ReactElement;
