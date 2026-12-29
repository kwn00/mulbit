"use client";

import { type CSSProperties, type KeyboardEvent, useId, useLayoutEffect, useMemo, useRef } from "react";
import { calendar } from "../../generated/recipes/calendar.ts";
import { useLabels } from "../../labels.tsx";
import { dayFormat, lettersOf, monthOf } from "../../utils/days.ts";

interface Option {
  value: number;
  label: string;
  disabled: boolean;
}

/** How long a list has to stand still before what lies in its middle is taken, in ms. */
const SETTLED = 120;

/** A list that turns. What stands in its middle is chosen, whether it was turned there, pressed or reached with the keyboard. */
function Wheel({ label, options, value, onValueChange }: { label: string; options: Option[]; value: number; onValueChange: (value: number) => void }) {
  const classes = calendar();
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const placed = useRef(false);
  const index = options.findIndex((option) => option.value === value);

  /** As it is laid out, and not rounded as `offsetHeight` is: a hundred years would add that up to a whole row. */
  const heightOf = (node: HTMLElement) => (node.scrollHeight - node.clientHeight) / Math.max(1, options.length - 1) || 1;
  useLayoutEffect(() => {
    const node = list.current!;
    const top = index * heightOf(node);
    // The first time it is there already.
    if (placed.current && node.scrollTo) node.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    else node.scrollTop = top;
    placed.current = true;
  }, [index]);
  useLayoutEffect(() => () => clearTimeout(timer.current), []);

  /** The closest one to a place in the list that can be chosen. */
  const near = (place: number) =>
    options.reduce<number>((best, option, i) => (!option.disabled && (best < 0 || Math.abs(i - place) < Math.abs(best - place)) ? i : best), -1);
  const take = (place: number) => {
    const next = options[near(place)];
    if (next && next.value !== value) onValueChange(next.value);
    return next;
  };
  function settle() {
    const node = list.current;
    if (!node) return;
    const height = heightOf(node);
    // Turned to one that cannot be chosen, it goes back.
    if (take(Math.round(node.scrollTop / height))?.value === value) node.scrollTo?.({ top: index * height, behavior: "smooth" });
  }
  // The timer outlives the render it was set in, and with it what the other list stood at.
  const settled = useRef(settle);
  useLayoutEffect(() => void (settled.current = settle));
  function onKeyDown(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowUp: index - 1, ArrowDown: index + 1, PageUp: index - 5, PageDown: index + 5, Home: 0, End: options.length - 1 };
    const next = steps[event.key];
    if (next === undefined) return;
    event.preventDefault();
    take(Math.max(0, Math.min(options.length - 1, next)));
  }
  return (
    <div
      ref={list}
      role="listbox"
      aria-label={label}
      aria-activedescendant={`${id}${value}`}
      tabIndex={0}
      className={classes.wheel}
      onKeyDown={onKeyDown}
      onScroll={() => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => settled.current(), SETTLED);
      }}
    >
      {options.map((option, i) => (
        <div
          key={option.value}
          id={`${id}${option.value}`}
          role="option"
          aria-selected={option.value === value}
          aria-disabled={option.disabled || undefined}
          className={classes.option}
          onClick={() => !option.disabled && take(i)}
        >
          {option.label}
        </div>
      ))}
    </div>
  );
}

/** How many years there are to turn to on both sides, where nothing says how far it goes. */
const PAST = 100;
const FUTURE = 20;

interface MonthWheelProps {
  month: string;
  now: string;
  min: string | undefined;
  max: string | undefined;
  locale: string;
  onMonthChange: (month: string) => void;
}

/** The year and the month side by side, for a day that is far away. */
export function MonthWheel({ month, now, min, max, locale, onMonthChange }: MonthWheelProps) {
  const labels = useLabels();
  const classes = calendar();
  const year = Number(month.slice(0, 4));
  const number = Number(month.slice(5));
  const [years, months, yearFirst] = useMemo(() => {
    const thisYear = Number(now.slice(0, 4)) || year;
    const first = min ? Number(min.slice(0, 4)) : Math.min(thisYear - PAST, year);
    const last = max ? Number(max.slice(0, 4)) : Math.max(thisYear + FUTURE, year);
    const yearName = dayFormat(locale, { year: "numeric" });
    const monthName = dayFormat(locale, { month: "long" });
    const parts = new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }).formatToParts(0).map((part) => part.type);
    return [
      Array.from({ length: Math.max(1, last - first + 1) }, (_, i) => ({ value: first + i, label: yearName.of(`${String(first + i).padStart(4, "0")}-01-01`), disabled: false })),
      Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: monthName.of(`2000-${String(i + 1).padStart(2, "0")}-01`) })),
      parts.indexOf("year") < parts.indexOf("month"),
    ];
  }, [locale, max, min, now, year]);
  // Both lists can come to a stop before the calendar has been drawn again.
  const latest = useRef(month);
  useLayoutEffect(() => void (latest.current = month));
  const to = (place: "year" | "month", value: number) => {
    const [oldYear, oldMonth] = latest.current.split("-") as [string, string];
    const next = place === "year" ? `${String(value).padStart(4, "0")}-${oldMonth}` : `${oldYear}-${String(value).padStart(2, "0")}`;
    latest.current = min && next < monthOf(min) ? monthOf(min) : max && next > monthOf(max) ? monthOf(max) : next;
    onMonthChange(latest.current);
  };
  const isOut = (value: number) => {
    const each = `${month.slice(0, 4)}-${String(value).padStart(2, "0")}`;
    return (!!min && each < monthOf(min)) || (!!max && each > monthOf(max));
  };
  const wheels = [
    <Wheel key="year" label={labels.year} options={years} value={year} onValueChange={(next) => to("year", next)} />,
    <Wheel key="month" label={labels.month} options={months.map((each) => ({ ...each, disabled: isOut(each.value) }))} value={number} onValueChange={(next) => to("month", next)} />,
  ];
  // The same size in both lists.
  const letters = lettersOf([...months, ...years].map(({ label }) => label));
  return <div className={classes.wheels} style={{ "--mulbit-calendar-letters": letters } as CSSProperties}>{yearFirst ? wheels : wheels.reverse()}</div>;
}
