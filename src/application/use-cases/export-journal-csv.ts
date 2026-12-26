import type { AppContext } from "@/application/app-context";
import { toCsv } from "@/application/csv";
import { listJournalEntries } from "@/application/use-cases/list-journal-entries";
import { checkPeriod, type Period } from "@/domain/period";

const HEADER = [
  "date",
  "entry no",
  "description",
  "account code",
  "account name",
  "debit",
  "credit",
];

/**
 * The journal entries of a period as CSV, one row per journal line, oldest entry first.
 * @throws ValidationError when the period isn't two dates in order.
 */
export function exportJournalCsv(app: AppContext, period: Period): string {
  checkPeriod(period);
  const oldestFirst = listJournalEntries(app, period).toReversed();
  const rows = oldestFirst.flatMap(({ id, date, description, lines }) =>
    lines.map((line) => [
      date,
      id,
      description,
      line.accountCode,
      line.accountName,
      line.debit,
      line.credit,
    ]),
  );
  return toCsv([HEADER, ...rows]);
}
