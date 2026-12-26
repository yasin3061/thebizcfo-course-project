import type { TypedInvoiceLine } from "@/domain/invoice";

/** A new line on the invoice form, before anything is typed. */
export const emptyLine: TypedInvoiceLine = {
  description: "",
  quantity: "1",
  unitPrice: "",
  discountPercent: "0",
  gstRate: "18",
};
