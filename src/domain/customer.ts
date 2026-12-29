import { ValidationError } from "./errors";
import { isGstin } from "./gstin";

export interface CustomerDetails {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
  /** The customer's GST number, or null when they have none. */
  readonly gstin: string | null;
}

export interface Customer extends CustomerDetails {
  readonly id: number;
}

/** A customer's details, without which customer it is. */
export function detailsOf({ name, email, phone, address, gstin }: Customer): CustomerDetails {
  return { name, email, phone, address, gstin };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Tidies a customer's details as they were typed, and checks them.
 * @throws ValidationError naming every detail that is missing or wrong.
 */
export function checkCustomerDetails(typed: CustomerDetails): CustomerDetails {
  const details = {
    name: typed.name.trim(),
    email: typed.email.trim(),
    phone: typed.phone.trim(),
    address: typed.address.trim(),
    gstin: typed.gstin?.trim().toUpperCase() || null,
  };

  const problems: Record<string, string> = {};
  if (!details.name) problems.name = "Enter the customer's name.";
  if (!EMAIL.test(details.email)) problems.email = "Enter an email address like name@example.com.";
  if (!details.phone) problems.phone = "Enter the customer's phone number.";
  if (!details.address) problems.address = "Enter the customer's address.";
  if (details.gstin && !isGstin(details.gstin)) {
    problems.gstin = "Enter a 15-character GSTIN like 27ABCDE1234F1Z5, or leave it empty.";
  }
  if (Object.keys(problems).length > 0) throw new ValidationError(problems);

  return details;
}
