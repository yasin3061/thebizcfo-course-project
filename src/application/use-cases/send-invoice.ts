import type { AppContext } from "@/application/app-context";
import { findCustomer, findInvoice } from "@/application/find";
import { calculateTotals } from "@/domain/gst";
import { invoiceNumber, requireSendable } from "@/domain/invoice";
import { postSentInvoice } from "@/domain/posting";

/**
 * Gives a draft the next number, locks it and posts it to the ledger, all in one transaction.
 * @throws ValidationError when the invoice was already sent, is dated after today, or has nothing to
 * charge for.
 * @throws NotFoundError when there is no such invoice.
 */
export function sendInvoice(app: AppContext, id: number): void {
  app.transactions.run((repositories) => {
    const { invoices, journal } = repositories;
    const invoice = findInvoice(repositories, id);
    requireSendable(invoice, app.clock.today());
    // A numbered invoice is never deleted, so counting them leaves no gaps.
    const number = invoiceNumber(invoices.countNumbered() + 1);
    invoices.save({ ...invoice, status: "sent", number });
    journal.add(
      postSentInvoice({
        invoiceId: id,
        invoiceNumber: number,
        customerName: findCustomer(repositories, invoice.customerId).name,
        date: invoice.issueDate,
        totals: calculateTotals(invoice.lines),
      }),
    );
  });
}
