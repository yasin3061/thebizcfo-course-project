import { addDays, isDate } from "./dates";
import { ValidationError } from "./errors";

/** A range of dates like "2026-01-01" to "2026-01-31". Both of them count. */
export interface Period {
  readonly from: string;
  readonly to: string;
}

/** The whole calendar month that a date falls in. */
export function monthOf(date: string): Period {
  const from = `${date.slice(0, 7)}-01`;
  // 31 days after the 1st is always in the next month, whose 1st is one day after our last.
  const nextMonth = addDays(from, 31).slice(0, 7);
  return { from, to: addDays(`${nextMonth}-01`, -1) };
}

/** @throws ValidationError when a date is missing or wrong, or they are in the wrong order. */
export function checkPeriod({ from, to }: Period): void {
  const problems: Record<string, string> = {};
  if (!isDate(from)) problems.from = "Enter the first date.";
  if (!isDate(to)) problems.to = "Enter the last date.";
  else if (isDate(from) && to < from) problems.to = "Enter a last date on or after the first date.";
  if (Object.keys(problems).length > 0) throw new ValidationError(problems);
}
