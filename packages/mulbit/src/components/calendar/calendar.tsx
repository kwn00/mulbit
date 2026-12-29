"use client";

import {
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ForwardedRef,
  forwardRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { calendar } from "../../generated/recipes/calendar.ts";
import { visuallyHidden } from "../../generated/recipes/visually-hidden.ts";
import { ChevronLeftIcon, ChevronRightIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";
import { addDays, addMonths, besideWeeks, clamp, dayFormat, isDay, lastOf, lettersOf, monthOf, today, weekdayOf, weeksOf } from "../../utils/days.ts";
import { useLayerAround } from "../../utils/layers.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { useSoftEdges } from "../../utils/use-soft-edges.ts";
import { useFieldValue } from "../field/use-field-value.ts";
import { MonthWheel } from "./month-wheel.tsx";

/** A day as "2026-03-14", or with `range` the first and the last of several. `""` is none. */
export type CalendarValue = string | readonly [string, string];

/** What can be chosen, and how it is written. */
export interface CalendarDays {
  /** The first day that can be chosen. */
  min?: string | undefined;
  /** The last day that can be chosen. */
  max?: string | undefined;
  /** Whether a day between them cannot be chosen, such as one that is booked. A range does not go over it. */
  isDateDisabled?: ((day: string) => boolean) | undefined;
  /** The day a week begins with: 0 is Sunday, 1 Monday. @default 0 */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** The language the days are written in. @default that of the labels */
  locale?: string | undefined;
}

export interface CalendarProps<Range extends boolean = false>
  extends Omit<ComponentPropsWithoutRef<"div">, "value" | "defaultValue" | "onChange" | "children">,
    CalendarDays {
  /** Two days are chosen, and with them all between. @default false */
  range?: Range | undefined;
  /** The chosen day as "2026-03-14", or `""`. With `range` the first and the last as `["2026-03-14", "2026-03-16"]`. */
  value?: (Range extends true ? readonly [string, string] : string) | undefined;
  defaultValue?: (Range extends true ? readonly [string, string] : string) | undefined;
  /** Called when a day is chosen, and with `range` once both are. */
  onValueChange?: ((value: Range extends true ? [string, string] : string) => void) | undefined;
  /** The month that is seen, as "2026-03". */
  month?: string | undefined;
  /** @default the month of the value, or this one */
  defaultMonth?: string | undefined;
  onMonthChange?: ((month: string) => void) | undefined;
  /** Can be looked through, but nothing else can be chosen. @default false */
  readOnly?: boolean | undefined;
  /** @default false */
  disabled?: boolean | undefined;
  /** The key it has in a form. A range is sent as two values. */
  name?: string | undefined;
  /** The `id` of the form it belongs to, where it is not inside of it. */
  form?: string | undefined;
}

const NONE = ["", ""] as const;
const never = () => () => {};
/** The two ends of a value. One day is both of them. */
export const endsOf = (value: CalendarValue | undefined): readonly [string, string] => {
  const [from, to] = typeof value === "string" ? [value, value] : (value ?? NONE);
  return isDay(from) && isDay(to) ? (from <= to ? [from, to] : [to, from]) : NONE;
};
const STEPS: Record<string, (day: string, first: number, years: boolean) => string> = {
  ArrowUp: (day) => addDays(day, -7),
  ArrowDown: (day) => addDays(day, 7),
  Home: (day, first) => addDays(day, -((weekdayOf(day) - first + 7) % 7)),
  End: (day, first) => addDays(day, 6 - ((weekdayOf(day) - first + 7) % 7)),
  PageUp: (day, _, years) => addMonths(day, years ? -12 : -1),
  PageDown: (day, _, years) => addMonths(day, years ? 12 : 1),
};
/** How far a finger has to go for the next month, in px. */
const SWIPE = 40;

/** A month to choose a day from, or a range of days. `ref` is the box around all of it. */
export const Calendar = forwardRef(function Calendar(
  {
    range = false, value, defaultValue, onValueChange, month: givenMonth, defaultMonth, onMonthChange, min, max, isDateDisabled,
    weekStartsOn = 0, locale: givenLocale, readOnly = false, disabled: own = false, name, form, className, style, onKeyDown: onKeyDownOutside, ...props
  }: CalendarProps<boolean>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const labels = useLabels();
  const locale = useMemo(() => besideWeeks(givenLocale ?? labels.locale), [givenLocale, labels.locale]);
  const classes = calendar();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [disabled, within] = useDisabled(own);
  const [chosen, setChosen] = useFieldValue<CalendarValue>(value, defaultValue ?? (range ? NONE : ""), root);
  const [from, to] = endsOf(chosen);

  // A server may be in another day than its reader, so it knows of none.
  const now = useSyncExternalStore(never, today, () => "");
  const home = isDay(from) ? from : now && clamp(now, min, max);
  const [ownMonth, setOwnMonth] = useState(defaultMonth);
  const month = givenMonth ?? ownMonth ?? monthOf(home);
  const [turned, setTurned] = useState(0);
  const [picksMonth, setPicksMonth] = useState(false);
  // The wheels are no controls of the browser, and would go on turning.
  if (picksMonth && disabled) setPicksMonth(false);
  const show = (next: string) => {
    if (next === month) return;
    setTurned(next > month ? 1 : -1);
    setOwnMonth(next);
    onMonthChange?.(next);
  };
  /** The first end of a range, while the other one is still to be chosen. It goes with a reset of the form. */
  const [begun, setBegun] = useFieldValue(undefined, "", root);
  // A value that comes from outside is shown, and takes the place of what was begun. One that is chosen here is in sight
  // already, be it by its last day.
  const [seen, setSeen] = useState(`${from} ${to}`);
  if (seen !== `${from} ${to}`) {
    setSeen(`${from} ${to}`);
    setBegun("");
    if (from && ownMonth !== undefined && monthOf(from) !== month && monthOf(to) !== month) setOwnMonth(monthOf(from));
  }

  /** Where the focus or the pointer is, which the range then reaches to. */
  const [reach, setReach] = useState<string>();
  const [active, setActive] = useState<string>();
  const toFocus = useRef<string>(undefined);
  useEffect(() => {
    if (!toFocus.current) return;
    root.current?.querySelector<HTMLElement>(`[data-day="${toFocus.current}"]`)?.focus({ focusVisible: true });
    toFocus.current = undefined;
  });

  const isOut = (day: string) => (!!min && day < min) || (!!max && day > max);
  const weeks = useMemo(() => (month ? weeksOf(month, weekStartsOn) : Array.from({ length: 5 }, () => Array<undefined>(7).fill(undefined))), [month, weekStartsOn]);
  const days = weeks.flat().filter((day) => day !== undefined);
  /** The closest days on both sides that a range begun here cannot go over. */
  const [before, after] = useMemo(() => {
    if (!begun || !isDateDisabled || !month) return [];
    const last = lastOf(month);
    let [low, high]: [string | undefined, string | undefined] = [undefined, undefined];
    for (let day = begun; !low && day >= `${month}-01`; day = addDays(day, -1)) if (isDateDisabled(day)) low = day;
    for (let day = begun; !high && day <= last; day = addDays(day, 1)) if (isDateDisabled(day)) high = day;
    return [low, high];
  }, [begun, isDateDisabled, month]);
  const isClosed = (day: string) => isOut(day) || !!isDateDisabled?.(day);
  const isBeyond = (day: string) => (!!before && day < before) || (!!after && day > after);

  const [low, high] = begun ? endsOf([begun, reach && !isClosed(reach) && !isBeyond(reach) ? reach : begun]) : [from, to];
  const inMonth = (day: string | undefined) => (day && month && monthOf(day) === month ? day : undefined);
  const tabbable = inMonth(active) ?? inMonth(from) ?? inMonth(now && !isOut(now) ? now : undefined) ?? days.find((day) => !isClosed(day)) ?? days[0];

  const format = useMemo(
    () => ({
      month: dayFormat(locale, { year: "numeric", month: "long" }),
      day: dayFormat(locale, { year: "numeric", month: "long", day: "numeric", weekday: "long" }),
      weekday: dayFormat(locale, { weekday: "short" }),
      weekdayName: dayFormat(locale, { weekday: "long" }),
    }),
    [locale],
  );
  // Not of the month that is seen, or the title would change its size from one to the next.
  const [inTitle, inWeekday] = useMemo(() => {
    const starts = Array.from({ length: 12 }, (_, i) => addMonths("2000-01-01", i));
    // The first of a month falls on every day of the week within a year.
    return [lettersOf(starts.map(format.month.of)), lettersOf(starts.map(format.weekday.of))];
  }, [format]);

  function choose(day: string) {
    if (readOnly || isClosed(day)) return;
    if (!range) {
      (onValueChange as ((value: string) => void) | undefined)?.(day);
      return setChosen(day);
    }
    // Too far for this range, it is the beginning of another one.
    if (!begun || isBeyond(day)) {
      setReach(day);
      return setBegun(day);
    }
    const next = [...endsOf([begun, day])] as [string, string];
    setBegun("");
    (onValueChange as ((value: [string, string]) => void) | undefined)?.(next);
    setChosen(next);
  }
  const flipped = () => getComputedStyle(root.current!).direction === "rtl";
  function giveUp(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDownOutside?.(event);
    if (event.key !== "Escape" || !begun || event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    setBegun("");
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const day = (event.target as HTMLElement).dataset.day;
    if (!day) return;
    const side = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const next = side ? addDays(day, flipped() ? -side : side) : STEPS[event.key]?.(day, weekStartsOn, event.shiftKey);
    if (!next) return;
    event.preventDefault();
    const reached = clamp(next, min, max);
    toFocus.current = reached;
    setActive(reached);
    show(monthOf(reached));
  }

  const touch = useRef<{ x: number; y: number }>(undefined);
  const swiped = useRef(false);
  function onPointerUp(event: PointerEvent) {
    const start = touch.current;
    touch.current = undefined;
    if (!start) return;
    const [x, y] = [event.clientX - start.x, event.clientY - start.y];
    if (Math.abs(x) < SWIPE || Math.abs(x) < 1.5 * Math.abs(y)) return;
    swiped.current = true;
    turn(x < 0 !== flipped() ? 1 : -1);
  }

  const canTurn = (by: number) => {
    if (!month || disabled) return false;
    const next = monthOf(addMonths(`${month}-01`, by));
    return by < 0 ? !min || next >= monthOf(min) : !max || next <= monthOf(max);
  };
  const turn = (by: number) => canTurn(by) && show(monthOf(addMonths(`${month}-01`, by)));
  const turner = (by: number, label: string, icon: ReactElement) => (
    <button type="button" className={classes.turn} aria-label={label} aria-disabled={!canTurn(by) || undefined} onClick={() => turn(by)}>
      {icon}
    </button>
  );
  // What a calendar is in can let the weeks scroll, as the popup of a `DateField` does.
  const edges = useSoftEdges();
  // There the arrows would move with every month that has a week more or less, and be gone from under the finger.
  const steady = useLayerAround();
  const title = month ? format.month.of(`${month}-01`) : "\u00a0";

  return (
    <div
      role="group"
      aria-label={labels.calendar}
      {...props}
      ref={useMergedRefs<HTMLDivElement>(root, ref, within)}
      className={cx(classes.root, className)}
      style={{ "--mulbit-calendar-weeks": steady ? 6 : weeks.length, "--mulbit-calendar-turned": turned, ...style } as CSSProperties}
      data-disabled={disabled ? "" : undefined}
      onKeyDown={giveUp}
    >
      <div className={classes.header} style={{ "--mulbit-calendar-letters": inTitle } as CSSProperties}>
        <button type="button" className={classes.title} aria-expanded={picksMonth} disabled={own} onClick={() => setPicksMonth(!picksMonth)}>
          <span id={id} aria-live="polite">
            {title}
          </span>
          <span className={visuallyHidden()}>{`, ${labels.chooseMonth}`}</span>
          <ChevronRightIcon className={classes.titleIcon} strokeWidth={2.5} />
        </button>
        {!picksMonth && (
          <div className={classes.turns}>
            {turner(-1, labels.previousMonth, <ChevronLeftIcon />)}
            {turner(1, labels.nextMonth, <ChevronRightIcon />)}
          </div>
        )}
      </div>
      <div className={classes.body} data-wheels={picksMonth ? "" : undefined}>
        {picksMonth && month ? (
          <MonthWheel month={month} now={now} min={min} max={max} locale={locale} onMonthChange={show} />
        ) : (
          <div role="grid" className={classes.grid} aria-labelledby={id} aria-multiselectable={range || undefined} aria-readonly={readOnly || undefined} aria-disabled={disabled || undefined}>
            <div role="row" className={cx(classes.week, classes.weekdays)} style={{ "--mulbit-calendar-letters": inWeekday } as CSSProperties}>
              {Array.from({ length: 7 }, (_, i) => {
                // The 4th of January 1970 was a Sunday.
                const day = addDays("1970-01-04", weekStartsOn + i);
                return (
                  <div key={i} role="columnheader" aria-label={format.weekdayName.of(day)} className={classes.weekday}>
                    {format.weekday.of(day)}
                  </div>
                );
              })}
            </div>
            <div
              key={month}
              ref={edges}
              role="rowgroup"
              className={classes.weeks}
              data-turned={turned ? "" : undefined}
              onKeyDown={onKeyDown}
              onPointerDown={(event) => {
                swiped.current = false;
                touch.current = event.pointerType === "mouse" ? undefined : { x: event.clientX, y: event.clientY };
              }}
              onPointerUp={onPointerUp}
              onPointerCancel={() => (touch.current = undefined)}
              onPointerLeave={() => setReach(begun)}
              onClickCapture={(event) => {
                // Only the click that a finger leaves behind. That of a key has no `detail`.
                if (swiped.current && event.detail) event.stopPropagation();
                swiped.current = false;
              }}
            >
              {weeks.map((week, row) => (
                <div key={row} role="row" className={classes.week}>
                  {week.map((day, place) => {
                    if (!day) return <div key={place} role="gridcell" className={classes.cell} />;
                    const isEnd = day === low || day === high;
                    const within = !!low && day >= low && day <= high;
                    const spans = low !== high && within;
                    const end = !spans ? "" : day === low ? labels.rangeStart : day === high ? labels.rangeEnd : "";
                    return (
                      <div
                        key={place}
                        role="gridcell"
                        aria-selected={within}
                        className={classes.cell}
                        data-band={spans ? (day === low ? "start" : day === high ? "end" : "middle") : undefined}
                      >
                        <button
                          type="button"
                          className={classes.day}
                          data-day={day}
                          data-selected={isEnd ? "" : undefined}
                          data-beyond={isBeyond(day) ? "" : undefined}
                          aria-label={end ? `${format.day.of(day)}, ${end}` : format.day.of(day)}
                          aria-current={day === now ? "date" : undefined}
                          aria-disabled={isClosed(day) || undefined}
                          disabled={own}
                          tabIndex={day === tabbable ? 0 : -1}
                          onClick={() => {
                            setActive(day);
                            choose(day);
                          }}
                          onFocus={() => setReach(day)}
                          onPointerEnter={(event) => event.pointerType === "mouse" && setReach(day)}
                        >
                          {Number(day.slice(8))}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {/* Of a range that is only begun nothing is sent: it is not yet chosen, and the one before is no longer seen. */}
      {name && !own && (!range ? [from] : begun ? NONE : [from, to]).map((each, i) => <input key={i} type="hidden" name={name} form={form} value={each} />)}
    </div>
  );
}) as <Range extends boolean = false>(props: CalendarProps<Range> & { ref?: ForwardedRef<HTMLDivElement> | undefined }) => ReactElement;
