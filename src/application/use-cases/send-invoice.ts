import type { AppContext } from "@/application/app-context";
import { findCustomer, findInvoice } from "@/application/find";
import { send } from "@/domain/invoice-transitions";

/**
 * Gives a draft the next number, locks it and posts it to the ledger, all in one transaction.
 * @throws ValidationError when the invoice was already sent, is dated after today, or has nothing to
 * charge for.
 * @throws NotFoundError when there is no such invoice.
 */
export function sendInvoice(app: AppContext, id: number): void {
  app.transactions.run((repositories) => {
    const { invoices, journal } = repositories;
    const draft = findInvoice(repositories, id);
    const { invoice, entry } = send(draft, {
      customer: findCustomer(repositories, draft.customerId),
      // A numbered invoice is never deleted, so counting them leaves no gaps.
      numbered: invoices.countNumbered(),
      today: app.clock.today(),
    });
    invoices.save(invoice);
    journal.add(entry);
  });
}
