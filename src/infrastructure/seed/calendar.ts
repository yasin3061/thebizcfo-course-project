import { addDays } from "@/domain/dates";
import { monthOf } from "@/domain/period";

/** The month that is `count` months before the one `date` is in, like "2026-01". */
function monthBefore(date: string, count: number): string {
  let month = date.slice(0, 7);
  for (let step = 0; step < count; step++) month = addDays(`${month}-01`, -1).slice(0, 7);
  return month;
}

/** The same day six months earlier, or that month's last day when it is a shorter month. */
export function sixMonthsBefore(date: string): string {
  const month = monthBefore(date, 6);
  const sameDay = `${month}-${date.slice(8)}`;
  const lastDay = monthOf(`${month}-01`).to;
  return sameDay < lastDay ? sameDay : lastDay;
}

/** The last six dates that fall on this day of the month (1 to 28), today included. */
export function lastSixMonthly(day: number, today: string): string[] {
  const inMonth = (count: number) => `${monthBefore(today, count)}-${String(day).padStart(2, "0")}`;
  return [0, 1, 2, 3, 4, 5, 6]
    .map(inMonth)
    .filter((date) => date <= today)
    .slice(0, 6);
}
