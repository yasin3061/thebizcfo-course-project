import { csvResponse } from "@/app/_components/use-case-outcome";
import { getApp } from "@/app/_composition/app";
import { exportJournalCsv } from "@/application/use-cases/export-journal-csv";

/** `GET /ledger/journal.csv?from=2026-01-01&to=2026-01-31`: the journal entries as a CSV file. */
export function GET(request: Request): Response {
  return csvResponse(request, "journal", (period) => exportJournalCsv(getApp(), period));
}
