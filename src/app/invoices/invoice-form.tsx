"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Field } from "@/app/_components/field";
import { GstRateOptions } from "@/app/_components/gst-rate-options";
import { isDate } from "@/domain/dates";
import type { Problems } from "@/domain/errors";
import { usualDueDate } from "@/domain/invoice";
import type { InvoiceFormValues } from "./actions";
import { emptyLine } from "./empty-line";

interface InvoiceFormProps {
  readonly action: (previous: Problems, values: InvoiceFormValues) => Promise<Problems>;
  readonly values: InvoiceFormValues;
  readonly customers: readonly { readonly id: number; readonly name: string }[];
  readonly cancelHref: string;
}

type LineValues = InvoiceFormValues["lines"][number];

const LINE_BOXES = [
  { field: "description", label: "Description" },
  { field: "quantity", label: "Quantity" },
  { field: "unitPrice", label: "Unit price (₹)" },
  { field: "discountPercent", label: "Discount %" },
] as const;

export function InvoiceForm({
  action,
  values: savedValues,
  customers,
  cancelHref,
}: InvoiceFormProps) {
  const [problems, submit, isSaving] = useActionState(action, {});
  const [values, setValues] = useState(savedValues);

  const change = (changes: Partial<InvoiceFormValues>) => setValues({ ...values, ...changes });
  const changeLine = (index: number, changes: Partial<LineValues>) =>
    change({
      lines: values.lines.map((line, at) => (at === index ? { ...line, ...changes } : line)),
    });

  /** The due date moves along with the issue date, until the owner picks another one. */
  function changeIssueDate(issueDate: string) {
    const { issueDate: before, dueDate } = values;
    const isUsual = !dueDate || (isDate(before) && dueDate === usualDueDate(before));
    const moves = isUsual && isDate(issueDate);
    change({ issueDate, dueDate: moves ? usualDueDate(issueDate) : dueDate });
  }

  function save(event: FormEvent) {
    event.preventDefault();
    startTransition(() => submit(values));
  }

  return (
    <form onSubmit={save} className="wide">
      {problems.status && (
        <p className="problem" role="alert">
          {problems.status}
        </p>
      )}
      <div className="field-row">
        <Field name="customerId" label="Customer" problem={problems.customerId}>
          {(box) => (
            <select
              {...box}
              value={values.customerId}
              onChange={(event) => change({ customerId: event.target.value })}
            >
              <option value="">Choose a customer</option>
              {customers.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field name="issueDate" label="Issue date" problem={problems.issueDate}>
          {(box) => (
            <input
              type="date"
              {...box}
              value={values.issueDate}
              onChange={(event) => changeIssueDate(event.target.value)}
            />
          )}
        </Field>
        <Field name="dueDate" label="Due date" problem={problems.dueDate}>
          {(box) => (
            <input
              type="date"
              {...box}
              value={values.dueDate}
              onChange={(event) => change({ dueDate: event.target.value })}
            />
          )}
        </Field>
      </div>

      <h2>Lines</h2>
      {values.lines.map((line, index) => (
        <fieldset key={index} className="line-row">
          <legend>Line {index + 1}</legend>
          {LINE_BOXES.map(({ field, label }) => (
            <Field
              key={field}
              name={`lines.${index}.${field}`}
              label={label}
              problem={problems[`lines.${index}.${field}`]}
            >
              {(box) => (
                <input
                  type="text"
                  inputMode={field === "description" ? "text" : "decimal"}
                  {...box}
                  value={line[field]}
                  onChange={(event) => changeLine(index, { [field]: event.target.value })}
                />
              )}
            </Field>
          ))}
          <Field
            name={`lines.${index}.gstRate`}
            label="GST rate"
            problem={problems[`lines.${index}.gstRate`]}
          >
            {(box) => (
              <select
                {...box}
                value={line.gstRate}
                onChange={(event) => changeLine(index, { gstRate: event.target.value })}
              >
                <GstRateOptions />
              </select>
            )}
          </Field>
          <button
            type="button"
            className="button-secondary"
            aria-label={`Remove line ${index + 1}`}
            onClick={() => change({ lines: values.lines.filter((_line, at) => at !== index) })}
          >
            Remove
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        className="button-secondary"
        onClick={() => change({ lines: [...values.lines, emptyLine] })}
      >
        Add line
      </button>

      <div className="form-actions">
        <button type="submit" className="button" disabled={isSaving}>
          Save draft
        </button>
        <Link href={cancelHref}>Cancel</Link>
      </div>
    </form>
  );
}
