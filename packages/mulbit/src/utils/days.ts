/**
 * Days as they are written in a form: "2026-03-14", and months as "2026-03". They sort like any other text, can be
 * stored and sent as they are, and have no hour and no time zone that could move them to the day before.
 */
const at = (day: string) => {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  const moment = new Date(0);
  moment.setUTCFullYear(year, month - 1, date);
  return moment;
};
const pad = (number: number, length: number) => String(number).padStart(length, "0");
const write = (year: number, month: number, date: number) => `${pad(year, 4)}-${pad(month, 2)}-${pad(date, 2)}`;
const written = (moment: Date) => write(moment.getUTCFullYear(), moment.getUTCMonth() + 1, moment.getUTCDate());

/** Whether it is a day there is: neither "" nor the 30th of February. */
export const isDay = (text: string | undefined): text is string => /^\d{4}-\d\d-\d\d$/.test(text ?? "") && written(at(text!)) === text;

/** Today where the reader is. */
export function today(): string {
  const now = new Date();
  return write(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export const monthOf = (day: string) => day.slice(0, 7);
export const weekdayOf = (day: string) => at(day).getUTCDay();
const lengthOf = (month: string) => {
  const last = at(`${month}-01`);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  return last.getUTCDate();
};
export const lastOf = (month: string) => `${month}-${pad(lengthOf(month), 2)}`;

export function addDays(day: string, count: number): string {
  const moment = at(day);
  moment.setUTCDate(moment.getUTCDate() + count);
  return written(moment);
}

/** The same day of another month, or its last one: a month after the 31st of January is the 28th of February. */
export function addMonths(day: string, count: number): string {
  const moment = at(`${monthOf(day)}-01`);
  moment.setUTCMonth(moment.getUTCMonth() + count);
  const month = monthOf(written(moment));
  return `${month}-${pad(Math.min(Number(day.slice(8)), lengthOf(month)), 2)}`;
}

export const clamp = (day: string, min: string | undefined, max: string | undefined) => (min && day < min ? min : max && day > max ? max : day);

/** The weeks of a month. A place that belongs to the month before or after is empty. `first` is the day a week begins with, 0 being Sunday. */
export function weeksOf(month: string, first: number): Array<Array<string | undefined>> {
  const before = (weekdayOf(`${month}-01`) - first + 7) % 7;
  const count = lengthOf(month);
  return Array.from({ length: Math.ceil((before + count) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, place) => {
      const date = week * 7 + place - before + 1;
      return date >= 1 && date <= count ? `${month}-${pad(date, 2)}` : undefined;
    }),
  );
}

/** Writes days in the words of a language. */
export function dayFormat(locale: string, options: Intl.DateTimeFormatOptions) {
  const format = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  return {
    of: (day: string) => format.format(at(day)),
    between: (from: string, to: string) => format.formatRange(at(from), at(to)),
  };
}
