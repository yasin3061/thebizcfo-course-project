"use client";

import Link from "next/link";
import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import { Field } from "@/app/_components/field";
import { FormProblem } from "@/app/_components/form-problem";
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

/** The form while it is open. Each line has a key that stays with it when others are removed. */
interface OpenForm extends Omit<InvoiceFormValues, "lines"> {
  readonly lines: readonly { readonly key: number; readonly values: LineValues }[];
}

/** What came of the last save. Problems name a line by its place then, which `lineKeys` gives. */
interface SaveOutcome {
  readonly problems: Problems;
  readonly lineKeys: readonly number[];
}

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
  const [{ problems, lineKeys }, submit, isSaving] = useActionState(
    async (previous: SaveOutcome, { lines, ...rest }: OpenForm): Promise<SaveOutcome> => ({
      problems: await action(previous.problems, {
        ...rest,
        lines: lines.map((line) => line.values),
      }),
      lineKeys: lines.map((line) => line.key),
    }),
    { problems: {}, lineKeys: [] },
  );
  const [values, setValues] = useState<OpenForm>({
    ...savedValues,
    lines: savedValues.lines.map((line, index) => ({ key: index, values: line })),
  });
  const nextKey = useRef(savedValues.lines.length);

  const change = (changes: Partial<OpenForm>) => setValues({ ...values, ...changes });
  const changeLine = (key: number, changes: Partial<LineValues>) =>
    change({
      lines: values.lines.map((line) =>
        line.key === key ? { key, values: { ...line.values, ...changes } } : line,
      ),
    });
  const problemWith = (key: number, field: keyof LineValues) =>
    problems[`lines.${lineKeys.indexOf(key)}.${field}`];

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
      <FormProblem problem={problems.status} />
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
      {values.lines.map(({ key, values: line }, index) => (
        <fieldset key={key} className="line-row">
          <legend>Line {index + 1}</legend>
          {LINE_BOXES.map(({ field, label }) => (
            <Field
              key={field}
              name={`lines.${index}.${field}`}
              label={label}
              problem={problemWith(key, field)}
            >
              {(box) => (
                <input
                  type="text"
                  inputMode={field === "description" ? "text" : "decimal"}
                  {...box}
                  value={line[field]}
                  onChange={(event) => changeLine(key, { [field]: event.target.value })}
                />
              )}
            </Field>
          ))}
          <Field
            name={`lines.${index}.gstRate`}
            label="GST rate"
            problem={problemWith(key, "gstRate")}
          >
            {(box) => (
              <select
                {...box}
                value={line.gstRate}
                onChange={(event) => changeLine(key, { gstRate: event.target.value })}
              >
                <GstRateOptions />
              </select>
            )}
          </Field>
          <button
            type="button"
            className="button-secondary"
            aria-label={`Remove line ${index + 1}`}
            onClick={() => change({ lines: values.lines.filter((other) => other.key !== key) })}
          >
            Remove
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        className="button-secondary"
        onClick={() =>
          change({ lines: [...values.lines, { key: nextKey.current++, values: emptyLine }] })
        }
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
