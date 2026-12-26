import type { JournalLine } from "./journal-entry";
import { Money } from "./money";

export type AccountType = "Asset" | "Liability" | "Equity" | "Income" | "Expense";

/** One line of the chart of accounts. */
export interface Account {
  readonly code: string;
  readonly name: string;
  readonly type: AccountType;
}

export interface AccountBalance extends Account {
  readonly balance: Money;
}

/** The accounts that our posting rules use, by what they are for. */
export const accountCodes = {
  bank: "1000",
  accountsReceivable: "1100",
  inputCgst: "1200",
  inputSgst: "1210",
  outputCgst: "2200",
  outputSgst: "2210",
  ownersCapital: "3000",
  sales: "4000",
  rent: "5000",
  salaries: "5100",
  officeSupplies: "5200",
  travel: "5300",
  utilities: "5400",
} as const;

/** Assets and expenses grow with debits. The other types grow with credits. */
export function isDebitAccount(account: Account): boolean {
  return account.type === "Asset" || account.type === "Expense";
}

/** What an account holds after the lines posted to it. */
export function accountBalance(account: Account, lines: readonly JournalLine[]): Money {
  const own = lines.filter((line) => line.accountCode === account.code);
  const debits = Money.sum(own.map((line) => line.debit));
  const credits = Money.sum(own.map((line) => line.credit));
  return isDebitAccount(account) ? debits.subtract(credits) : credits.subtract(debits);
}
