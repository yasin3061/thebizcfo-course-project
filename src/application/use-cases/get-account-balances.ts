import { loadAccountBalances } from "@/application/account-balances";
import type { AppContext } from "@/application/app-context";
import { isDebitAccount, type Account } from "@/domain/account";
import { isDate } from "@/domain/dates";
import { ValidationError } from "@/domain/errors";
import { credit, debit, type JournalLine } from "@/domain/journal-entry";
import { Money } from "@/domain/money";

/** An account with its balance on the debit or the credit side. The other side is zero. */
export type AccountSides = Account & Pick<JournalLine, "debit" | "credit">;

export interface AccountBalances {
  readonly accounts: readonly AccountSides[];
  /** Equal to the total credits, because every journal entry balances. */
  readonly totalDebits: Money;
  readonly totalCredits: Money;
}

/**
 * What every account held at the end of a day, from the ledger.
 * @throws ValidationError when that isn't a real date.
 */
export function getAccountBalances(app: AppContext, asOf: string): AccountBalances {
  if (!isDate(asOf)) throw new ValidationError({ asOf: "Enter a date." });
  return app.transactions.run((repositories) => {
    const accounts = loadAccountBalances(repositories, { to: asOf }).map(
      ({ balance, ...account }) => ({ ...account, ...sidesOf(account, balance) }),
    );
    return {
      accounts,
      totalDebits: Money.sum(accounts.map((account) => account.debit)),
      totalCredits: Money.sum(accounts.map((account) => account.credit)),
    };
  });
}

/** A balance below zero, like an overdrawn bank account, belongs on the other side. */
function sidesOf(account: Account, balance: Money): JournalLine {
  const amount = balance.isNegative() ? Money.zero.subtract(balance) : balance;
  const isDebit = isDebitAccount(account) !== balance.isNegative();
  return isDebit ? debit(account.code, amount) : credit(account.code, amount);
}
