// Finding one thing in the books that has to be there.
import type { Repositories } from "@/application/ports/transaction-runner";
import type { Customer } from "@/domain/customer";
import { NotFoundError } from "@/domain/errors";
import type { Invoice } from "@/domain/invoice";

/** @throws NotFoundError when there is no such customer. */
export function findCustomer({ customers }: Repositories, id: number): Customer {
  const customer = customers.find(id);
  if (!customer) throw new NotFoundError("This customer doesn't exist.");
  return customer;
}

/** @throws NotFoundError when there is no such invoice. */
export function findInvoice({ invoices }: Repositories, id: number): Invoice {
  const invoice = invoices.find(id);
  if (!invoice) throw new NotFoundError("This invoice doesn't exist. It may have been deleted.");
  return invoice;
}
