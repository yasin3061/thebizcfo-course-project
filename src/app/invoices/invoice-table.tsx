import Link from "next/link";
import type { InvoiceView } from "@/application/invoice-view";
import { formatDate } from "@/domain/dates";
import { statusLabels } from "./status-label";

export function InvoiceTable({ invoices }: { readonly invoices: readonly InvoiceView[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Invoice</th>
          <th>Customer</th>
          <th>Issued</th>
          <th>Due</th>
          <th>Status</th>
          <th className="amount">Total</th>
        </tr>
      </thead>
      <tbody>
        {invoices.map((invoice) => (
          <tr key={invoice.id}>
            <td>
              <Link href={`/invoices/${invoice.id}`}>{invoice.number ?? "Draft"}</Link>
            </td>
            <td>{invoice.customer.name}</td>
            <td className="date">{formatDate(invoice.issueDate)}</td>
            <td className="date">{formatDate(invoice.dueDate)}</td>
            <td>{statusLabels[invoice.status]}</td>
            <td className="amount">{invoice.totals.total.format()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
