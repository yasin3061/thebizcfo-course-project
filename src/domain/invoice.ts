import type { Customer, CustomerDetails } from "./customer";
import { addDays, isDate } from "./dates";
import { ValidationError } from "./errors";
import { GST_RATE_PROBLEM, isGstRate, type LineInput } from "./gst";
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

export interface DraftInvoice extends InvoiceDraft {
  readonly id: number;
  readonly status: "draft";
  readonly number: null;
  readonly billTo: null;
  readonly paidOn: null;
}

export interface SentInvoice extends InvoiceDraft {
  readonly id: number;
  readonly status: "sent";
  /** Like "INV-0001". */
  readonly number: string;
  /** The customer's details as they were when the invoice was sent. */
  readonly billTo: CustomerDetails;
  readonly paidOn: null;
}

export interface PaidInvoice extends Omit<SentInvoice, "status" | "paidOn"> {
  readonly status: "paid";
  readonly paidOn: string;
}

/** `invoice-transitions.ts` has the steps from each kind to the next. */
export type Invoice = DraftInvoice | SentInvoice | PaidInvoice;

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
      problem("gstRate", GST_RATE_PROBLEM);
    }
  });
  if (Object.keys(problems).length > 0) throw new ValidationError(problems);

  return { customerId: typed.customerId, issueDate, dueDate, lines };
}

/** @throws ValidationError when the invoice has been sent, which locks it. */
export function requireDraft(invoice: Invoice): asserts invoice is DraftInvoice {
  if (invoice.status !== "draft") {
    throw new ValidationError({ status: "This invoice has been sent, so it can't be changed." });
  }
}
