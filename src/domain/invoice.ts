import type { Customer } from "./customer";
import { addDays, isDate } from "./dates";
import { ValidationError } from "./errors";
import { calculateTotals, isGstRate, type LineInput } from "./gst";
import { isPrice } from "./money";

/** The life of an invoice, in order. Only a draft can be edited or deleted. */
export const INVOICE_STATUSES = ["draft", "sent", "paid"] as const;

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export interface InvoiceLine extends LineInput {
  readonly description: string;
}

/** What the owner decides about an invoice. The rest follows from sending it and being paid. */
export interface InvoiceDraft {
  readonly customerId: number;
  readonly issueDate: string;
  readonly dueDate: string;
  readonly lines: readonly InvoiceLine[];
}

export interface Invoice extends InvoiceDraft {
  readonly id: number;
  readonly status: InvoiceStatus;
  /** Like "INV-0001". A draft has none. */
  readonly number: string | null;
  readonly paidOn: string | null;
}

/** A line as typed on the form, before it is checked. */
export type TypedInvoiceLine = { readonly [Field in keyof InvoiceLine]: string };

/** A draft as typed on the form, before it is checked. An empty due date means the usual one. */
export interface TypedInvoiceDraft extends Omit<InvoiceDraft, "lines"> {
  readonly lines: readonly TypedInvoiceLine[];
}

const DAYS_TO_PAY = 30;

export function usualDueDate(issueDate: string): string {
  return addDays(issueDate, DAYS_TO_PAY);
}

const QUANTITY = /^\d{1,9}(\.\d{1,3})?$/;
const DISCOUNT = /^(\d{1,2}(\.\d{1,2})?|100(\.0{1,2})?)$/;

/**
 * Tidies a draft as it was typed, and checks it. A draft may have no lines yet.
 * `customer` is the one the draft names, or undefined when there is no such customer.
 * @throws ValidationError naming everything that is wrong. Problems with a line are named by its
 * place, counting from 0: "lines.0.quantity".
 */
export function checkInvoiceDraft(
  typed: TypedInvoiceDraft,
  customer: Customer | undefined,
): InvoiceDraft {
  const problems: Record<string, string> = {};
  if (!customer) problems.customerId = "Choose a customer.";
  const issueDate = typed.issueDate.trim();
  let dueDate = typed.dueDate.trim();
  if (!isDate(issueDate)) {
    problems.issueDate = "Enter the issue date.";
  } else {
    dueDate ||= usualDueDate(issueDate);
    if (!isDate(dueDate)) problems.dueDate = "Enter the due date.";
    else if (dueDate < issueDate) {
      problems.dueDate = "Enter a due date on or after the issue date.";
    }
  }

  const lines: InvoiceLine[] = [];
  typed.lines.forEach((typedLine, index) => {
    const description = typedLine.description.trim();
    const quantity = typedLine.quantity.trim();
    const unitPrice = typedLine.unitPrice.trim();
    const discountPercent = typedLine.discountPercent.trim() || "0";
    const gstRate = typedLine.gstRate;

    const problem = (field: keyof InvoiceLine, message: string) => {
      problems[`lines.${index}.${field}`] = message;
    };
    if (!description) problem("description", "Enter a description.");
    if (!QUANTITY.test(quantity) || Number(quantity) === 0) {
      problem("quantity", "Enter a quantity above 0, like 2 or 1.5.");
    }
    if (!isPrice(unitPrice)) {
      problem("unitPrice", "Enter a price like 1500 or 1500.50, without commas.");
    }
    if (!DISCOUNT.test(discountPercent)) {
      problem("discountPercent", "Enter a discount from 0 to 100.");
    }
    if (isGstRate(gstRate)) {
      lines.push({ description, quantity, unitPrice, discountPercent, gstRate });
    } else {
      problem("gstRate", "Choose a GST rate: 0, 5, 12, 18 or 28.");
    }
  });
  if (Object.keys(problems).length > 0) throw new ValidationError(problems);

  return { customerId: typed.customerId, issueDate, dueDate, lines };
}

/** @throws ValidationError when the invoice has been sent, which locks it. */
export function requireDraft(invoice: Invoice): void {
  if (invoice.status !== "draft") {
    throw new ValidationError({ status: "This invoice has been sent, so it can't be changed." });
  }
}

/** An invoice's number from its place in the order of sending: 42 gives "INV-0042". */
export function invoiceNumber(place: number): string {
  return `INV-${String(place).padStart(4, "0")}`;
}

/**
 * Checks that an invoice can be sent. Its issue date is the date of the sale in the books, so it
 * can't be after `today`.
 * @throws ValidationError when it was already sent, is dated after today, or has nothing to charge for.
 */
export function requireSendable(invoice: Invoice, today: string): void {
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
}

/**
 * Checks that a sent invoice can be marked paid on this date.
 * @throws ValidationError when it was never sent or is already paid, or the date can't be right.
 */
export function requirePayable(
  invoice: Invoice,
  paidOn: string,
  today: string,
): asserts invoice is Invoice & { readonly number: string } {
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
}
