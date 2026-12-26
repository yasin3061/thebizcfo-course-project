import type { AppContext } from "@/application/app-context";
import type { JournalFilter, PostedEntry } from "@/application/ports/journal-repository";
import type { JournalLine } from "@/domain/journal-entry";

export interface JournalLineView extends JournalLine {
  readonly accountName: string;
}

export interface JournalEntryView extends PostedEntry {
  readonly lines: readonly JournalLineView[];
}

/**
 * The journal entries that match, newest first, with the names of their accounts. Without a filter,
 * all of them.
 */
export function listJournalEntries(
  app: AppContext,
  filter: JournalFilter = {},
): JournalEntryView[] {
  return app.transactions.run(({ accounts, journal }) => {
    const names = new Map(accounts.list().map(({ code, name }) => [code, name]));
    return journal.list(filter).map((entry) => ({
      ...entry,
      lines: entry.lines.map((line) => ({
        ...line,
        accountName: names.get(line.accountCode) ?? line.accountCode,
      })),
    }));
  });
}
