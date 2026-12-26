import type { Customer } from "@/domain/customer";
import { calculateTotals } from "@/domain/gst";
import type { Invoice } from "@/domain/invoice";
import { Money } from "@/domain/money";

export interface CustomerSummary extends Customer {
  /** What the customer owes us: their invoices that were sent and not paid yet. */
  readonly outstanding: Money;
}

export function summariseCustomer(
  customer: Customer,
  invoices: readonly Invoice[],
): CustomerSummary {
  const owed = invoices.filter(
    (invoice) => invoice.customerId === customer.id && invoice.status === "sent",
  );
  return {
    ...customer,
    outstanding: Money.sum(owed.map((invoice) => calculateTotals(invoice.lines).total)),
  };
}
