import { Money } from "./money";

/** One line of a journal entry. One side has the amount and the other is zero. */
export interface JournalLine {
  readonly accountCode: string;
  readonly debit: Money;
  readonly credit: Money;
}

/** The document an entry came from. A payment's id is the id of the invoice it paid. */
export type JournalSource =
  | { readonly type: "invoice" | "payment" | "expense"; readonly id: number }
  | { readonly type: "opening"; readonly id: null };

export interface JournalEntry {
  readonly date: string;
  readonly description: string;
  readonly source: JournalSource;
  readonly lines: readonly JournalLine[];
}

export function debit(accountCode: string, amount: Money): JournalLine {
  return { accountCode, debit: amount, credit: Money.zero };
}

export function credit(accountCode: string, amount: Money): JournalLine {
  return { accountCode, debit: Money.zero, credit: amount };
}

/**
 * The only way to make a journal entry, so that every entry in the books balances. Lines of nothing
 * (such as the tax on a 0% sale) are left out.
 * @throws Error when the entry doesn't balance. That is a mistake in our code, not the owner's.
 */
export function createJournalEntry(entry: JournalEntry): JournalEntry {
  const lines = entry.lines.filter((line) => !line.debit.isZero() || !line.credit.isZero());
  if (lines.length < 2) {
    throw new Error(`The entry "${entry.description}" needs at least two lines`);
  }
  for (const amount of lines.flatMap((line) => [line.debit, line.credit])) {
    if (amount.isNegative() || !amount.equals(amount.round())) {
      throw new Error(`The entry "${entry.description}" must be in whole paise above zero`);
    }
  }
  const debits = Money.sum(lines.map((line) => line.debit));
  const credits = Money.sum(lines.map((line) => line.credit));
  if (!debits.equals(credits)) {
    throw new Error(
      `The entry "${entry.description}" doesn't balance: ` +
        `debits ${debits.format()}, credits ${credits.format()}`,
    );
  }
  return { ...entry, lines };
}
