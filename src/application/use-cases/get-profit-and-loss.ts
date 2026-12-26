import { loadAccountBalances } from "@/application/account-balances";
import type { AppContext } from "@/application/app-context";
import type { AccountBalance } from "@/domain/account";
import { Money } from "@/domain/money";
import { checkPeriod, type Period } from "@/domain/period";

export interface ProfitAndLoss {
  readonly income: readonly AccountBalance[];
  readonly totalIncome: Money;
  /** Every expense account, also the ones without expenses in the period. */
  readonly expenses: readonly AccountBalance[];
  readonly totalExpenses: Money;
  /** Below zero when the business made a loss. */
  readonly netProfit: Money;
}

/**
 * What the business earned and spent in a period, from the ledger.
 * @throws ValidationError when the period isn't two dates in order.
 */
export function getProfitAndLoss(app: AppContext, period: Period): ProfitAndLoss {
  checkPeriod(period);
  return app.transactions.run((repositories) => {
    const balances = loadAccountBalances(repositories, { to: period.to });
    const income = balances.filter((account) => account.type === "Income");
    const expenses = balances.filter((account) => account.type === "Expense");
    const totalIncome = Money.sum(income.map((account) => account.balance));
    const totalExpenses = Money.sum(expenses.map((account) => account.balance));
    return {
      income,
      totalIncome,
      expenses,
      totalExpenses,
      netProfit: totalIncome.subtract(totalExpenses),
    };
  });
}
