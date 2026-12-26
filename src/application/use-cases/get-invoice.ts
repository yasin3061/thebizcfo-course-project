import type { AppContext } from "@/application/app-context";
import { findCustomer, findInvoice } from "@/application/find";
import { viewInvoice, type InvoiceView } from "@/application/invoice-view";

/** @throws NotFoundError when there is no such invoice. */
export function getInvoice(app: AppContext, id: number): InvoiceView {
  return app.transactions.run((repositories) => {
    const invoice = findInvoice(repositories, id);
    return viewInvoice(invoice, findCustomer(repositories, invoice.customerId));
  });
}
