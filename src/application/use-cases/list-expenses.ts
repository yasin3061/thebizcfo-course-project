import type { AppContext } from "@/application/app-context";
import { viewExpense, type ExpenseView } from "@/application/expense-view";
import type { ExpenseFilter } from "@/application/ports/expense-repository";

export interface ExpenseList {
  /** The expenses that match the filter, newest first. */
  readonly expenses: readonly ExpenseView[];
  /** The months that have expenses, as `YYYY-MM`, newest first. */
  readonly months: readonly string[];
  /** The month that is listed, or undefined for all of them. */
  readonly month: string | undefined;
}

/** The expenses that match. Without a filter, or with a month that has no expenses, all of them. */
export function listExpenses(app: AppContext, filter: ExpenseFilter = {}): ExpenseList {
  return app.transactions.run(({ expenses }) => {
    const months = [...new Set(expenses.list({}).map((expense) => expense.date.slice(0, 7)))];
    const month = months.find((each) => each === filter.month);
    return {
      expenses: expenses.list({ category: filter.category, month }).map(viewExpense),
      months,
      month,
    };
  });
}
