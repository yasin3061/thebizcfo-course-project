import type { AppContext } from "@/application/app-context";
import { listAccounts } from "@/application/use-cases/list-accounts";
import { listJournalEntries } from "@/application/use-cases/list-journal-entries";
import { Money } from "@/domain/money";

/** The journal as short text, newest entry first: "2026-01-10 Invoice …: Dr … / Cr …". */
export function journalOf(app: AppContext): string[] {
  return listJournalEntries(app).map((entry) => {
    const lines = entry.lines.map((line) =>
      line.debit.isZero()
        ? `Cr ${line.accountName} ${line.credit}`
        : `Dr ${line.accountName} ${line.debit}`,
    );
    return `${entry.date} ${entry.description}: ${lines.join(" / ")}`;
  });
}

/** The accounts that aren't at zero, as "Bank 118.00". */
export function balancesOf(app: AppContext): string[] {
  return listAccounts(app)
    .filter((account) => !account.balance.isZero())
    .map((account) => `${account.name} ${account.balance}`);
}

/** The debit balances and the credit balances of all accounts. The books balance when they match. */
export function booksOf(app: AppContext): { debits: string; credits: string } {
  const side = (...types: string[]) =>
    Money.sum(
      listAccounts(app)
        .filter((account) => types.includes(account.type))
        .map((account) => account.balance),
    ).toString();
  return { debits: side("Asset", "Expense"), credits: side("Liability", "Equity", "Income") };
}
