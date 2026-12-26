"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Field, type BoxProps } from "@/app/_components/field";
import { GstRateOptions } from "@/app/_components/gst-rate-options";
import { EXPENSE_CATEGORIES } from "@/domain/expense";
import { recordExpenseAction, type ExpenseFormValues } from "./actions";

export function ExpenseForm({ today }: { readonly today: string }) {
  const [problems, submit, isSaving] = useActionState(recordExpenseAction, {});
  const [values, setValues] = useState<ExpenseFormValues>({
    date: today,
    vendor: "",
    category: "",
    description: "",
    amount: "",
    gstRate: "18",
  });

  /** Ties a box to its value. */
  const boxFor = (field: keyof ExpenseFormValues, box: BoxProps) => ({
    ...box,
    value: values[field],
    onChange: (event: { readonly target: { readonly value: string } }) =>
      setValues({ ...values, [field]: event.target.value }),
  });

  function save(event: FormEvent) {
    event.preventDefault();
    startTransition(() => submit(values));
  }

  return (
    <form onSubmit={save}>
      <Field name="date" label="Date" problem={problems.date}>
        {(box) => <input type="date" {...boxFor("date", box)} />}
      </Field>
      <Field name="vendor" label="Vendor" problem={problems.vendor}>
        {(box) => <input type="text" {...boxFor("vendor", box)} />}
      </Field>
      <Field name="category" label="Category" problem={problems.category}>
        {(box) => (
          <select {...boxFor("category", box)}>
            <option value="">Choose a category</option>
            {EXPENSE_CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        )}
      </Field>
      <Field name="description" label="Description" problem={problems.description}>
        {(box) => <input type="text" {...boxFor("description", box)} />}
      </Field>
      <Field name="amount" label="Amount before tax (₹)" problem={problems.amount}>
        {(box) => <input type="text" inputMode="decimal" {...boxFor("amount", box)} />}
      </Field>
      <Field name="gstRate" label="GST rate" problem={problems.gstRate}>
        {(box) => (
          <select {...boxFor("gstRate", box)}>
            <GstRateOptions />
          </select>
        )}
      </Field>
      <div className="form-actions">
        <button type="submit" className="button" disabled={isSaving}>
          Save expense
        </button>
        <Link href="/expenses">Cancel</Link>
      </div>
      <p className="hint">Saving posts the expense to the ledger and locks it.</p>
    </form>
  );
}
