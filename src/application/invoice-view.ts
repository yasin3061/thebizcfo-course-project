import { detailsOf, type Customer, type CustomerDetails } from "@/domain/customer";
import { calculateLine, calculateTotals, type LineAmounts, type Totals } from "@/domain/gst";
import type { Invoice, InvoiceLine } from "@/domain/invoice";

export interface InvoiceLineView extends InvoiceLine {
  readonly amounts: LineAmounts;
}

/** An invoice with everything the screens show about it. */
export interface InvoiceView extends Omit<Invoice, "billTo" | "lines"> {
  /** The customer as they are now on a draft, and as they were when it was sent after that. */
  readonly billTo: CustomerDetails;
  readonly lines: readonly InvoiceLineView[];
  readonly totals: Totals;
}

export function viewInvoice(invoice: Invoice, customer: Customer): InvoiceView {
  return {
    ...invoice,
    billTo: invoice.billTo ?? detailsOf(customer),
    lines: invoice.lines.map((line) => ({ ...line, amounts: calculateLine(line) })),
    totals: calculateTotals(invoice.lines),
  };
}
