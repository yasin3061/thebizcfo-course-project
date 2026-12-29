import type { AppContext } from "@/application/app-context";
import { findInvoice } from "@/application/find";
import { pay } from "@/domain/invoice-transitions";

/**
 * Records that a sent invoice was paid in full on a date, and posts it to the ledger, all in one
 * transaction.
 * @throws ValidationError when the invoice isn't waiting to be paid, or the date can't be right.
 * @throws NotFoundError when there is no such invoice.
 */
export function markInvoicePaid(app: AppContext, id: number, paidOn: string): void {
  app.transactions.run((repositories) => {
    const sent = findInvoice(repositories, id);
    const { invoice, entry } = pay(sent, paidOn, app.clock.today());
    repositories.invoices.save(invoice);
    repositories.journal.add(entry);
  });
}
