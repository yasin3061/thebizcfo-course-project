import type { AppContext } from "@/application/app-context";
import { findInvoice } from "@/application/find";
import { checkInvoiceDraft, requireDraft, type TypedInvoiceDraft } from "@/domain/invoice";

/**
 * @throws ValidationError when something on the draft is missing or wrong, or the invoice was sent.
 * @throws NotFoundError when there is no such invoice.
 */
export function updateDraftInvoice(app: AppContext, id: number, typed: TypedInvoiceDraft): void {
  app.transactions.run((repositories) => {
    const invoice = findInvoice(repositories, id);
    requireDraft(invoice);
    const draft = checkInvoiceDraft(typed, repositories.customers.find(typed.customerId));
    repositories.invoices.save({ ...invoice, ...draft });
  });
}
