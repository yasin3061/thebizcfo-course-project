// The posting rules: which accounts each document debits and credits.
import { accountCodes } from "./account";
import { calculateExpense, type Expense, type ExpenseCategory } from "./expense";
import { calculateTotals } from "./gst";
import type { PaidInvoice, SentInvoice } from "./invoice";
import { createJournalEntry, credit, debit, type JournalEntry } from "./journal-entry";
import type { Money } from "./money";

/** Sending an invoice: the customer owes us the total, which is our sale plus the tax on it. */
export function postSentInvoice(invoice: SentInvoice): JournalEntry {
  const { subtotal, cgst, sgst, total } = calculateTotals(invoice.lines);
  return createJournalEntry({
    date: invoice.issueDate,
    description: `Invoice ${invoice.number} to ${invoice.billTo.name}`,
    source: { type: "invoice", id: invoice.id },
    lines: [
      debit(accountCodes.accountsReceivable, total),
      credit(accountCodes.sales, subtotal),
      credit(accountCodes.outputCgst, cgst),
      credit(accountCodes.outputSgst, sgst),
    ],
  });
}

/** An invoice being paid: the money is in the bank, and the customer no longer owes it. */
export function postPaidInvoice(invoice: PaidInvoice): JournalEntry {
  const { total } = calculateTotals(invoice.lines);
  return createJournalEntry({
    date: invoice.paidOn,
    description: `Payment for ${invoice.number} from ${invoice.billTo.name}`,
    source: { type: "payment", id: invoice.id },
    lines: [debit(accountCodes.bank, total), credit(accountCodes.accountsReceivable, total)],
  });
}

const categoryAccounts: Readonly<Record<ExpenseCategory, string>> = {
  Rent: accountCodes.rent,
  Salaries: accountCodes.salaries,
  "Office Supplies": accountCodes.officeSupplies,
  Travel: accountCodes.travel,
  Utilities: accountCodes.utilities,
};

/** Recording an expense: the bank paid it at once, and the tax on it is ours to claim back. */
export function postExpense(expense: Expense): JournalEntry {
  const { taxable, cgst, sgst, total } = calculateExpense(expense);
  return createJournalEntry({
    date: expense.date,
    description: `Expense paid to ${expense.vendor}: ${expense.description}`,
    source: { type: "expense", id: expense.id },
    lines: [
      debit(categoryAccounts[expense.category], taxable),
      debit(accountCodes.inputCgst, cgst),
      debit(accountCodes.inputSgst, sgst),
      credit(accountCodes.bank, total),
    ],
  });
}

/** The money the owner put into the bank to start the business. Only the seed data has this. */
export function postOpeningBalance(date: string, amount: Money): JournalEntry {
  return createJournalEntry({
    date,
    description: "Opening balance",
    source: { type: "opening", id: null },
    lines: [debit(accountCodes.bank, amount), credit(accountCodes.ownersCapital, amount)],
  });
}
