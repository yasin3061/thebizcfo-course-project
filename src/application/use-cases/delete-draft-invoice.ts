import type { AppContext } from "@/application/app-context";
import { findInvoice } from "@/application/find";
import { requireDraft } from "@/domain/invoice";

/**
 * @throws ValidationError when the invoice was sent.
 * @throws NotFoundError when there is no such invoice.
 */
export function deleteDraftInvoice(app: AppContext, id: number): void {
  app.transactions.run((repositories) => {
    requireDraft(findInvoice(repositories, id));
    repositories.invoices.delete(id);
  });
}
