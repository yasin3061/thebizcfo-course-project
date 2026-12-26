import type { AppContext } from "@/application/app-context";
import { findCustomer } from "@/application/find";
import { viewInvoice, type InvoiceView } from "@/application/invoice-view";
import type { InvoiceFilter } from "@/application/ports/invoice-repository";

/** The invoices that match, newest first. Without a filter, all of them. */
export function listInvoices(app: AppContext, filter: InvoiceFilter = {}): InvoiceView[] {
  return app.transactions.run((repositories) =>
    repositories.invoices
      .list(filter)
      .map((invoice) => viewInvoice(invoice, findCustomer(repositories, invoice.customerId))),
  );
}
