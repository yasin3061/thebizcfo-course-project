"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { resultOrProblems } from "@/app/_components/result-or-problems";
import { getApp } from "@/app/_composition/app";
import { createCustomer } from "@/application/use-cases/create-customer";
import { updateCustomer } from "@/application/use-cases/update-customer";
import type { Problems } from "@/domain/errors";

// Only the shape of the form. The rules about a customer's details are in `domain/customer.ts`.
const customerForm = z.object({
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  address: z.string(),
  gstin: z.string(),
});
const customerId = z.number().int().positive();

export type CustomerFormValues = z.infer<typeof customerForm>;

export interface CustomerFormState {
  readonly values: CustomerFormValues;
  readonly problems: Problems;
}

export async function createCustomerAction(
  _previous: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  return saveCustomer(formData, (values) => createCustomer(getApp(), values).id);
}

export async function updateCustomerAction(
  id: number,
  _previous: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  return saveCustomer(
    formData,
    (values) => updateCustomer(getApp(), customerId.parse(id), values).id,
  );
}

/** Saves and opens the customer's page, or hands the form back with what was typed and why not. */
function saveCustomer(
  formData: FormData,
  save: (values: CustomerFormValues) => number,
): CustomerFormState {
  const values = customerForm.parse(Object.fromEntries(formData));
  const { result: id, problems } = resultOrProblems(() => save(values));
  if (problems) return { values, problems };
  redirect(`/customers/${id}`);
}
