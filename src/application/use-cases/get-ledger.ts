import type { AppContext } from "@/application/app-context";
import type { AccountBalance } from "@/domain/account";
import { listAccounts } from "@/application/use-cases/list-accounts";
import {
  listJournalEntries,
  type JournalEntryView,
} from "@/application/use-cases/list-journal-entries";

export interface Ledger {
  readonly accounts: readonly AccountBalance[];
  /** Newest first. */
  readonly entries: readonly JournalEntryView[];
}

/** The chart of accounts with its balances, and every journal entry. */
export function getLedger(app: AppContext): Ledger {
  return { accounts: listAccounts(app), entries: listJournalEntries(app) };
}
