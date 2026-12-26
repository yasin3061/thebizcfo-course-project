import type { JournalFilter } from "@/application/ports/journal-repository";
import type { Repositories } from "@/application/ports/transaction-runner";
import { accountBalance, type AccountBalance } from "@/domain/account";

/** Every account in code order, with its balance from the journal entries that match the filter. */
export function loadAccountBalances(
  { accounts, journal }: Repositories,
  filter: JournalFilter,
): AccountBalance[] {
  const lines = journal.list(filter).flatMap((entry) => entry.lines);
  return accounts
    .list()
    .map((account) => ({ ...account, balance: accountBalance(account, lines) }));
}
