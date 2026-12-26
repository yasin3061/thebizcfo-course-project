import type { Customer, CustomerDetails } from "@/domain/customer";

export interface CustomerRepository {
  add(details: CustomerDetails): Customer;
  /** Saves the details of a customer who is already in the books. */
  save(customer: Customer): void;
  find(id: number): Customer | undefined;
  /** Every customer, in name order. */
  list(): Customer[];
}
