import Form from "next/form";
import Link from "next/link";
import { Field } from "@/app/_components/field";
import { formatMonth } from "@/domain/dates";
import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/domain/expense";

interface ExpenseFilterProps {
  readonly category: ExpenseCategory | undefined;
  readonly month: string | undefined;
  /** The months to choose from. */
  readonly months: readonly string[];
}

/** Puts the choices in the address, like `/expenses?category=Rent&month=2026-01`. */
export function ExpenseFilter({ category, month, months }: ExpenseFilterProps) {
  return (
    // The key starts the boxes afresh when the address changes, so they show what is listed.
    <Form key={`${category} ${month}`} action="/expenses" className="filter-form">
      <Field name="category" label="Category" problem={undefined}>
        {(box) => (
          <select {...box} defaultValue={category ?? ""}>
            <option value="">All categories</option>
            {EXPENSE_CATEGORIES.map((each) => (
              <option key={each}>{each}</option>
            ))}
          </select>
        )}
      </Field>
      <Field name="month" label="Month" problem={undefined}>
        {(box) => (
          <select {...box} defaultValue={month ?? ""}>
            <option value="">All months</option>
            {months.map((each) => (
              <option key={each} value={each}>
                {formatMonth(each)}
              </option>
            ))}
          </select>
        )}
      </Field>
      <button type="submit" className="button-secondary">
        Filter
      </button>
      {(category || month) && (
        <p>
          <Link href="/expenses">Show all</Link>
        </p>
      )}
    </Form>
  );
}
