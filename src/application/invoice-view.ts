import type { Customer } from "@/domain/customer";
import { calculateLine, calculateTotals, type LineAmounts, type Totals } from "@/domain/gst";
import type { Invoice, InvoiceLine } from "@/domain/invoice";

export interface InvoiceLineView extends InvoiceLine {
  readonly amounts: LineAmounts;
}

/** An invoice with everything the screens show about it. */
export interface InvoiceView extends Invoice {
  readonly customer: Customer;
  readonly lines: readonly InvoiceLineView[];
  readonly totals: Totals;
}

export function viewInvoice(invoice: Invoice, customer: Customer): InvoiceView {
  return {
    ...invoice,
    customer,
    lines: invoice.lines.map((line) => ({ ...line, amounts: calculateLine(line) })),
    totals: calculateTotals(invoice.lines),
  };
}
