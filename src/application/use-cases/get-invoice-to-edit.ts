import type { AppContext } from "@/application/app-context";
import { findInvoice } from "@/application/find";
import type { Customer } from "@/domain/customer";
import type { Invoice } from "@/domain/invoice";

export interface InvoiceToEdit {
  readonly invoice: Invoice;
  /** Every customer the invoice could be for, in name order. */
  readonly customers: readonly Customer[];
}

/** @throws NotFoundError when there is no such invoice. */
export function getInvoiceToEdit(app: AppContext, id: number): InvoiceToEdit {
  return app.transactions.run((repositories) => ({
    invoice: findInvoice(repositories, id),
    customers: repositories.customers.list(),
  }));
}
