"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormProblem } from "@/app/_components/form-problem";
import { TextField } from "@/app/_components/text-field";
import type { CustomerFormState, CustomerFormValues } from "./actions";

interface CustomerFormProps {
  readonly action: (previous: CustomerFormState, formData: FormData) => Promise<CustomerFormState>;
  readonly values: CustomerFormValues;
  readonly cancelHref: string;
}

export function CustomerForm({ action, values: savedValues, cancelHref }: CustomerFormProps) {
  const [{ values, problems }, submit, isSaving] = useActionState(action, {
    values: savedValues,
    problems: {},
  });
  return (
    <form action={submit}>
      <FormProblem problem={problems.status} />
      <TextField name="name" label="Name" value={values.name} problem={problems.name} />
      <TextField name="email" label="Email" value={values.email} problem={problems.email} />
      <TextField name="phone" label="Phone" value={values.phone} problem={problems.phone} />
      <TextField
        name="address"
        label="Address"
        value={values.address}
        problem={problems.address}
        multiline
      />
      <TextField
        name="gstin"
        label="GSTIN (optional)"
        value={values.gstin}
        problem={problems.gstin}
        hint="15 characters, like 27ABCDE1234F1Z5"
      />
      <div className="form-actions">
        <button type="submit" className="button" disabled={isSaving}>
          Save customer
        </button>
        <Link href={cancelHref}>Cancel</Link>
      </div>
    </form>
  );
}
