import type { AppContext } from "@/application/app-context";
import { createCustomer } from "@/application/use-cases/create-customer";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { sendInvoice } from "@/application/use-cases/send-invoice";
import type { Customer } from "@/domain/customer";
import type { TypedExpense } from "@/domain/expense";
import type { TypedInvoiceDraft, TypedInvoiceLine } from "@/domain/invoice";

export function addCustomer(app: AppContext, name = "Sharma Traders"): Customer {
  return createCustomer(app, {
    name,
    email: "accounts@example.com",
    phone: "98200 11111",
    address: "12 Market Road, Pune 411001",
    gstin: null,
  });
}

/** One day of design work: ₹10,000 at 18% GST, so ₹11,800. */
export const designWork: TypedInvoiceLine = {
  description: "Design work",
  quantity: "1",
  unitPrice: "10000",
  discountPercent: "0",
  gstRate: "18",
};

/** 3 × ₹33.33 less 10% at 18% GST: taxable ₹89.99, CGST ₹8.10, SGST ₹8.10, total ₹106.19. */
export const discountedTiles: TypedInvoiceLine = {
  description: "Tiles",
  quantity: "3",
  unitPrice: "33.33",
  discountPercent: "10",
  gstRate: "18",
};

export function draftFor(
  customer: Customer,
  changes: Partial<TypedInvoiceDraft> = {},
): TypedInvoiceDraft {
  return {
    customerId: customer.id,
    issueDate: "2026-01-10",
    dueDate: "",
    lines: [designWork],
    ...changes,
  };
}

/** Makes an invoice and sends it. Returns its id. */
export function addSentInvoice(
  app: AppContext,
  customer: Customer,
  changes: Partial<TypedInvoiceDraft> = {},
): number {
  const { id } = createDraftInvoice(app, draftFor(customer, changes));
  sendInvoice(app, id);
  return id;
}

/** ₹4,999.50 before 18% GST: CGST and SGST are 449.955 each, so ₹449.96, and the total ₹5,899.42. */
export const officeChairs: TypedExpense = {
  date: "2026-01-12",
  vendor: "Pune Furniture",
  category: "Office Supplies",
  description: "Two office chairs",
  amount: "4999.50",
  gstRate: "18",
};
