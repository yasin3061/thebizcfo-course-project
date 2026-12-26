import Link from "next/link";
import type { ExpenseView } from "@/application/expense-view";
import { formatDate } from "@/domain/dates";

export function ExpenseTable({ expenses }: { readonly expenses: readonly ExpenseView[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Description</th>
          <th>Vendor</th>
          <th>Category</th>
          <th className="amount">Before tax</th>
          <th className="amount">CGST</th>
          <th className="amount">SGST</th>
          <th className="amount">Total</th>
        </tr>
      </thead>
      <tbody>
        {expenses.map(({ id, amounts, ...expense }) => (
          <tr key={id}>
            <td className="date">{formatDate(expense.date)}</td>
            <td>
              <Link href={`/expenses/${id}`}>{expense.description}</Link>
            </td>
            <td>{expense.vendor}</td>
            <td>{expense.category}</td>
            <td className="amount">{amounts.taxable.format()}</td>
            <td className="amount">{amounts.cgst.format()}</td>
            <td className="amount">{amounts.sgst.format()}</td>
            <td className="amount">{amounts.total.format()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
