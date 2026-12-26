import { loadAccountBalances } from "@/application/account-balances";
import type { AppContext } from "@/application/app-context";
import { viewExpense, type ExpenseView } from "@/application/expense-view";
import { findCustomer } from "@/application/find";
import { viewInvoice, type InvoiceView } from "@/application/invoice-view";
import { accountCodes, type AccountBalance } from "@/domain/account";
import { Money } from "@/domain/money";
import { monthOf } from "@/domain/period";

const RECENT = 5;

export interface Dashboard {
  /** What customers owe us: the balance of Accounts Receivable. */
  readonly receivables: Money;
  /** The balance of Bank. */
  readonly cash: Money;
  /** Sales in the current calendar month, before GST. */
  readonly incomeThisMonth: Money;
  readonly recentInvoices: readonly InvoiceView[];
  readonly recentExpenses: readonly ExpenseView[];
}

/** The money picture at a glance, and the newest documents. */
export function getDashboard(app: AppContext): Dashboard {
  return app.transactions.run((repositories) => {
    const { expenses, invoices } = repositories;
    const balances = loadAccountBalances(repositories, {});
    const thisMonth = loadAccountBalances(repositories, monthOf(app.clock.today()));
    return {
      receivables: balanceOf(accountCodes.accountsReceivable, balances),
      cash: balanceOf(accountCodes.bank, balances),
      incomeThisMonth: balanceOf(accountCodes.sales, thisMonth),
      recentInvoices: invoices
        .list({})
        .slice(0, RECENT)
        .map((invoice) => viewInvoice(invoice, findCustomer(repositories, invoice.customerId))),
      recentExpenses: expenses.list({}).slice(0, RECENT).map(viewExpense),
    };
  });
}

function balanceOf(code: string, balances: readonly AccountBalance[]): Money {
  return balances.find((account) => account.code === code)?.balance ?? Money.zero;
}
