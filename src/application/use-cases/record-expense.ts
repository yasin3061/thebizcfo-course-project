import type { AppContext } from "@/application/app-context";
import { checkExpense, type Expense, type TypedExpense } from "@/domain/expense";
import { postExpense } from "@/domain/posting";

/**
 * Saves an expense for good and posts it to the ledger, all in one transaction.
 * @throws ValidationError when something on it is missing or wrong.
 */
export function recordExpense(app: AppContext, typed: TypedExpense): Expense {
  const details = checkExpense(typed, app.clock.today());
  return app.transactions.run(({ expenses, journal }) => {
    const expense = expenses.add(details);
    journal.add(postExpense(expense));
    return expense;
  });
}
