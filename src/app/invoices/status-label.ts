import type { InvoiceStatus } from "@/domain/invoice";

export const statusLabels: Readonly<Record<InvoiceStatus, string>> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
};
