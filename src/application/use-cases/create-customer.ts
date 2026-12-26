import type { AppContext } from "@/application/app-context";
import { checkCustomerDetails, type Customer, type CustomerDetails } from "@/domain/customer";

/** @throws ValidationError when a detail is missing or wrong. */
export function createCustomer(app: AppContext, details: CustomerDetails): Customer {
  const checked = checkCustomerDetails(details);
  return app.transactions.run(({ customers }) => customers.add(checked));
}
