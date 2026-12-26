import type { AppContext } from "@/application/app-context";
import { findCustomer } from "@/application/find";
import { checkCustomerDetails, type Customer, type CustomerDetails } from "@/domain/customer";

/**
 * @throws ValidationError when a detail is missing or wrong.
 * @throws NotFoundError when there is no such customer.
 */
export function updateCustomer(app: AppContext, id: number, details: CustomerDetails): Customer {
  const checked = checkCustomerDetails(details);
  return app.transactions.run((repositories) => {
    const customer = { ...findCustomer(repositories, id), ...checked };
    repositories.customers.save(customer);
    return customer;
  });
}
