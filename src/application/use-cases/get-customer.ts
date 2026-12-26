import type { AppContext } from "@/application/app-context";
import { summariseCustomer, type CustomerSummary } from "@/application/customer-summary";
import { findCustomer } from "@/application/find";
import { viewInvoice, type InvoiceView } from "@/application/invoice-view";

export interface CustomerWithInvoices extends CustomerSummary {
  /** Newest first. */
  readonly invoices: readonly InvoiceView[];
}

/** @throws NotFoundError when there is no such customer. */
export function getCustomer(app: AppContext, id: number): CustomerWithInvoices {
  return app.transactions.run((repositories) => {
    const customer = findCustomer(repositories, id);
    const invoices = repositories.invoices.list({ customerId: id });
    return {
      ...summariseCustomer(customer, invoices),
      invoices: invoices.map((invoice) => viewInvoice(invoice, customer)),
    };
  });
}
