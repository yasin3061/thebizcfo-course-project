import type { AppContext } from "@/application/app-context";
import { findCustomer, findInvoice } from "@/application/find";
import { calculateTotals } from "@/domain/gst";
import { requirePayable } from "@/domain/invoice";
import { postPaidInvoice } from "@/domain/posting";

/**
 * Records that a sent invoice was paid in full on a date, and posts it to the ledger, all in one
 * transaction.
 * @throws ValidationError when the invoice isn't waiting to be paid, or the date can't be right.
 * @throws NotFoundError when there is no such invoice.
 */
export function markInvoicePaid(app: AppContext, id: number, paidOn: string): void {
  app.transactions.run((repositories) => {
    const { invoices, journal } = repositories;
    const invoice = findInvoice(repositories, id);
    requirePayable(invoice, paidOn, app.clock.today());
    invoices.save({ ...invoice, status: "paid", paidOn });
    journal.add(
      postPaidInvoice({
        invoiceId: id,
        invoiceNumber: invoice.number,
        customerName: findCustomer(repositories, invoice.customerId).name,
        date: paidOn,
        totals: calculateTotals(invoice.lines),
      }),
    );
  });
}
