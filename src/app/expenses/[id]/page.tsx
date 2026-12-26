import type { Metadata } from "next";
import { loadOrNotFound } from "@/app/_components/load-or-not-found";
import { getExpense } from "@/application/use-cases/get-expense";
import { formatDate } from "@/domain/dates";

export const metadata: Metadata = { title: "Expense" };

export default async function ExpensePage({ params }: PageProps<"/expenses/[id]">) {
  const { amounts, ...expense } = loadOrNotFound((await params).id, getExpense);
  return (
    <>
      <h1>Expense</h1>
      <dl className="details">
        <dt>Date</dt>
        <dd>{formatDate(expense.date)}</dd>
        <dt>Vendor</dt>
        <dd>{expense.vendor}</dd>
        <dt>Category</dt>
        <dd>{expense.category}</dd>
        <dt>Description</dt>
        <dd>{expense.description}</dd>
        <dt>GST rate</dt>
        <dd>{expense.gstRate}%</dd>
      </dl>
      <dl className="details totals">
        <dt>Amount before tax</dt>
        <dd>{amounts.taxable.format()}</dd>
        <dt>CGST</dt>
        <dd>{amounts.cgst.format()}</dd>
        <dt>SGST</dt>
        <dd>{amounts.sgst.format()}</dd>
        <dt>Total</dt>
        <dd>
          <strong>{amounts.total.format()}</strong>
        </dd>
      </dl>
      <p className="hint">This expense is in the ledger, so it can&apos;t be changed.</p>
    </>
  );
}
