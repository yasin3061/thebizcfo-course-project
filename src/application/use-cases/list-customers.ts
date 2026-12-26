import type { AppContext } from "@/application/app-context";
import { summariseCustomer, type CustomerSummary } from "@/application/customer-summary";

export function listCustomers(app: AppContext): CustomerSummary[] {
  return app.transactions.run(({ customers, invoices }) => {
    const sent = invoices.list({ status: "sent" });
    return customers.list().map((customer) => summariseCustomer(customer, sent));
  });
}
