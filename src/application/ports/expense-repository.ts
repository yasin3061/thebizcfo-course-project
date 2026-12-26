import type { Expense, ExpenseCategory, ExpenseDetails } from "@/domain/expense";

export interface ExpenseFilter {
  readonly category?: ExpenseCategory;
  /** A calendar month as `YYYY-MM`. */
  readonly month?: string;
}

/** Expenses are only ever added: a saved one is never changed or removed. */
export interface ExpenseRepository {
  add(details: ExpenseDetails): Expense;
  find(id: number): Expense | undefined;
  /** The expenses that match every part of the filter, newest first. */
  list(filter: ExpenseFilter): Expense[];
}
