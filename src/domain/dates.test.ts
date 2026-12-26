import { expect, it } from "vitest";
import { addDays, formatDate, formatMonth, isDate } from "./dates";

it.each([
  ["2026-01-15", 30, "2026-02-14"],
  ["2026-12-25", 30, "2027-01-24"],
  ["2028-02-28", 1, "2028-02-29"],
])("%s plus %i days is %s", (date, days, expected) => {
  expect(addDays(date, days)).toBe(expected);
});

it("knows a real date from a wrong one", () => {
  expect(isDate("2028-02-29")).toBe(true);
  for (const text of ["", "2026-02-29", "2026-13-01", "15-01-2026", "2026-1-5"]) {
    expect(isDate(text)).toBe(false);
  }
});

it("writes a date the way people read it", () => {
  expect(formatDate("2026-01-05")).toBe("5 Jan 2026");
});

it("writes a month the way people read it", () => {
  expect(formatMonth("2026-01")).toBe("January 2026");
});
