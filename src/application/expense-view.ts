import { calculateExpense, type Expense } from "@/domain/expense";
import type { LineAmounts } from "@/domain/gst";

/** An expense with its tax and total. */
export interface ExpenseView extends Expense {
  readonly amounts: LineAmounts;
}

export function viewExpense(expense: Expense): ExpenseView {
  return { ...expense, amounts: calculateExpense(expense) };
}
