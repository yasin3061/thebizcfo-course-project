// What moves an invoice on from draft to sent to paid. Each step checks the rules, and gives the
// invoice as it is afterwards together with the journal entry to post with it.
import { detailsOf, type Customer } from "./customer";
import { isDate } from "./dates";
import { ValidationError } from "./errors";
import { calculateTotals } from "./gst";
import { requireDraft, type Invoice, type PaidInvoice, type SentInvoice } from "./invoice";
import type { JournalEntry } from "./journal-entry";
import { postPaidInvoice, postSentInvoice } from "./posting";

export interface Transition<Next extends Invoice> {
  readonly invoice: Next;
  readonly entry: JournalEntry;
}

interface Sending {
  /** The customer the invoice is for. The invoice keeps their details as they are now. */
  readonly customer: Customer;
  /** How many invoices already have a number. This one gets the next. */
  readonly numbered: number;
  readonly today: string;
}

/**
 * Sends a draft: it gets its number, is locked, and the customer owes its total. Its issue date is
 * the date of the sale in the books, so it can't be after `today`.
 * @throws ValidationError when it was already sent, is dated after today, or has nothing to charge for.
 */
export function send(
  invoice: Invoice,
  { customer, numbered, today }: Sending,
): Transition<SentInvoice> {
  requireDraft(invoice);
  if (invoice.issueDate > today) {
    throw new ValidationError({
      issueDate:
        "Change the issue date to today's date or an earlier one before sending this invoice.",
    });
  }
  if (invoice.lines.length === 0) {
    throw new ValidationError({ lines: "Add at least one line before sending this invoice." });
  }
  if (calculateTotals(invoice.lines).total.isZero()) {
    throw new ValidationError({
      lines: "An invoice must come to more than ₹0.00 before it can be sent.",
    });
  }
  const sent: SentInvoice = {
    ...invoice,
    status: "sent",
    number: invoiceNumber(numbered + 1),
    billTo: detailsOf(customer),
  };
  return { invoice: sent, entry: postSentInvoice(sent) };
}

/**
 * Marks a sent invoice paid in full on a date.
 * @throws ValidationError when it was never sent or is already paid, or the date can't be right.
 */
export function pay(invoice: Invoice, paidOn: string, today: string): Transition<PaidInvoice> {
  if (invoice.status === "draft") {
    throw new ValidationError({ status: "Send this invoice before marking it paid." });
  }
  if (invoice.status === "paid") {
    throw new ValidationError({ status: "This invoice is already paid." });
  }
  if (!isDate(paidOn)) throw new ValidationError({ paidOn: "Enter the date the money came in." });
  if (paidOn < invoice.issueDate) {
    throw new ValidationError({ paidOn: "Enter a date on or after the issue date." });
  }
  if (paidOn > today) {
    throw new ValidationError({ paidOn: "Enter today's date or an earlier one." });
  }
  const paid: PaidInvoice = { ...invoice, status: "paid", paidOn };
  return { invoice: paid, entry: postPaidInvoice(paid) };
}

/** An invoice's number from its place in the order of sending: 42 gives "INV-0042". */
function invoiceNumber(place: number): string {
  return `INV-${String(place).padStart(4, "0")}`;
}
