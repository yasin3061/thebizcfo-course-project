import type { ReactNode } from "react";
import type { Problems } from "@/domain/errors";
import type { Period } from "@/domain/period";
import { Field } from "./field";

interface PeriodFormProps {
  /** The address that gets the dates, as in `/reports/pnl?from=2026-01-01&to=2026-01-31`. */
  readonly action: string;
  readonly period: Period;
  readonly problems?: Problems;
  /** The buttons. */
  readonly children: ReactNode;
}

/** Two dates, and buttons that send them. */
export function PeriodForm({ action, period, problems = {}, children }: PeriodFormProps) {
  return (
    // The key starts the boxes afresh when the address changes, so they show what is listed.
    <form key={`${period.from} ${period.to}`} action={action} className="filter-form">
      <Field name="from" label="From" problem={problems.from}>
        {(box) => <input type="date" required defaultValue={period.from} {...box} />}
      </Field>
      <Field name="to" label="To" problem={problems.to}>
        {(box) => <input type="date" required defaultValue={period.to} {...box} />}
      </Field>
      {children}
    </form>
  );
}
