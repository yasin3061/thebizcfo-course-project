import type { AppContext } from "@/application/app-context";
import { checkInvoiceDraft, type Invoice, type TypedInvoiceDraft } from "@/domain/invoice";

/** @throws ValidationError when something on the draft is missing or wrong. */
export function createDraftInvoice(app: AppContext, typed: TypedInvoiceDraft): Invoice {
  return app.transactions.run(({ customers, invoices }) =>
    invoices.add(checkInvoiceDraft(typed, customers.find(typed.customerId))),
  );
}
