import type { AppContext } from "@/application/app-context";
import { viewExpense, type ExpenseView } from "@/application/expense-view";
import { NotFoundError } from "@/domain/errors";

/** @throws NotFoundError when there is no such expense. */
export function getExpense(app: AppContext, id: number): ExpenseView {
  return app.transactions.run(({ expenses }) => {
    const expense = expenses.find(id);
    if (!expense) throw new NotFoundError("This expense doesn't exist.");
    return viewExpense(expense);
  });
}
