import { afterEach, expect, it, vi } from "vitest";
import { addDays, addMonths, besideWeeks, clamp, dayFormat, directionOf, isDay, lastOf, today, weekdayOf, weeksOf } from "../../src/utils/days.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("knows a day from what only looks like one", () => {
  for (const day of ["2026-03-14", "2024-02-29", "0099-12-31"]) expect(isDay(day), day).toBe(true);
  for (const text of ["", undefined, "2026-02-29", "2026-13-01", "2026-3-4", "2026-03-14T00:00", "26-03-14"]) expect(isDay(text), text).toBe(false);
});

it("goes on over the ends of months and years", () => {
  expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  expect(addDays("2024-03-01", -1)).toBe("2024-02-29");
  expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
  expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
  expect(addMonths("2024-02-29", 12)).toBe("2025-02-28");
  expect(lastOf("2024-02")).toBe("2024-02-29");
  expect(clamp("2026-03-14", "2026-03-20", undefined)).toBe("2026-03-20");
  expect(clamp("2026-03-14", undefined, "2026-03-01")).toBe("2026-03-01");
});

it("lays a month out in weeks, beginning with the day that is asked for", () => {
  // The 1st of March 2026 is a Sunday, and February of that year fits into four weeks.
  expect(weekdayOf("2026-03-01")).toBe(0);
  expect(weeksOf("2026-02", 0)).toHaveLength(4);
  expect(weeksOf("2026-03", 0)[0]![0]).toBe("2026-03-01");
  const monday = weeksOf("2026-03", 1);
  expect(monday).toHaveLength(6);
  expect(monday[0]).toEqual([undefined, undefined, undefined, undefined, undefined, undefined, "2026-03-01"]);
  expect(monday[5]!.filter(Boolean)).toEqual(["2026-03-30", "2026-03-31"]);
});

it("is the day of the reader, and the same day in every time zone", () => {
  vi.useFakeTimers({ now: new Date("2026-03-13T16:30:00Z") });
  for (const [zone, day] of [["Asia/Seoul", "2026-03-14"], ["America/Los_Angeles", "2026-03-13"], ["Pacific/Kiritimati", "2026-03-14"]] as const) {
    vi.stubEnv("TZ", zone);
    expect(today(), zone).toBe(day);
    expect(dayFormat("ko-KR", { dateStyle: "long" }).of("2026-03-14"), zone).toBe("2026년 3월 14일");
    expect(addDays("2026-03-08", 1), zone).toBe("2026-03-09");
  }
});

it("writes two days in two parts", () => {
  const long = { year: "numeric", month: "long", day: "numeric" } as const;
  for (const [locale, from, to, second] of [
    ["ko-KR", "2026-12-30", "2027-01-02", "2027년 1월 2일"],
    ["ko-KR", "2026-05-13", "2026-05-16", "16일"],
    ["en-US", "2026-05-13", "2026-05-16", "16, 2026"],
  ] as const) {
    const parts = dayFormat(locale, long).between(from, to);
    expect(parts[1]).toBe(second);
    expect(parts.join("")).toBe(new Intl.DateTimeFormat(locale, { ...long, timeZone: "UTC" }).formatRange(new Date(`${from}T00:00Z`), new Date(`${to}T00:00Z`)));
  }
  // Both are the same in what is asked for.
  expect(dayFormat("ko-KR", { month: "long" }).between("2026-05-13", "2026-05-16")).toEqual(["5월", ""]);
});

it("knows which way a day is read by its letters", () => {
  const long = { year: "numeric", month: "long", day: "numeric" } as const;
  for (const [locale, way] of [["ar-EG", "rtl"], ["fa-IR", "rtl"], ["he-IL", "rtl"], ["ko-KR", "ltr"], ["ja-JP", "ltr"], ["de-DE", "ltr"]]) expect(directionOf(dayFormat(locale!, long).of("2026-05-13")), locale).toBe(way);
  // Numbers alone, with the mark that Arabic has between them.
  for (const locale of ["ar-EG-u-nu-latn", "ar-AE"]) expect(directionOf(dayFormat(locale, { dateStyle: "short" }).of("2026-05-13")), locale).toBe("rtl");
  for (const numbers of ["13.5.2026", "2026. 5. 13.", "05/13/2026"]) expect(directionOf(numbers), numbers).toBeUndefined();
});

it("knows whose months are those of the weeks", () => {
  for (const locale of ["ko-KR", "en-US", "th-TH", "ja-JP-u-ca-japanese", "zh-TW-u-ca-roc"]) expect(besideWeeks(locale), locale).toBe(locale);
  expect(besideWeeks("fa-IR")).toBe("fa-IR-u-ca-gregory");
  expect(besideWeeks("ar-SA-u-ca-islamic-umalqura-nu-latn")).toBe("ar-SA-u-ca-gregory-nu-latn");
});
