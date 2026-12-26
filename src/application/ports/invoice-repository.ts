import type { Invoice, InvoiceDraft, InvoiceStatus } from "@/domain/invoice";

export interface InvoiceFilter {
  readonly status?: InvoiceStatus;
  readonly customerId?: number;
}

export interface InvoiceRepository {
  add(draft: InvoiceDraft): Invoice;
  /** Saves everything about an invoice that is already in the books, lines included. */
  save(invoice: Invoice): void;
  delete(id: number): void;
  find(id: number): Invoice | undefined;
  /** The invoices that match every part of the filter, newest first. */
  list(filter: InvoiceFilter): Invoice[];
  /** How many invoices have a number, which is every one that was ever sent. */
  countNumbered(): number;
}
