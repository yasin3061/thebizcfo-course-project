// Dates are text like "2026-01-15" everywhere, so no time zone can shift them by a day.

const parse = (date: string) => new Date(`${date}T00:00:00Z`);

/** Whether the text is a real calendar date written as `YYYY-MM-DD`. */
export function isDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = parse(text);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

export function addDays(date: string, days: number): string {
  const moved = parse(date);
  moved.setUTCDate(moved.getUTCDate() + days);
  return moved.toISOString().slice(0, 10);
}

const reader = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** The date as people read it: "15 Jan 2026". */
export function formatDate(date: string): string {
  return reader.format(parse(date));
}

const monthReader = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** A month like "2026-01" as people read it: "January 2026". */
export function formatMonth(month: string): string {
  return monthReader.format(parse(`${month}-01`));
}
