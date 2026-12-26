import type { Metadata } from "next";
import Link from "next/link";
import { loadOrNotFound } from "@/app/_components/load-or-not-found";
import { getApp } from "@/app/_composition/app";
import { statusLabels } from "@/app/invoices/status-label";
import { getInvoice } from "@/application/use-cases/get-invoice";
import { business } from "@/domain/business";
import { formatDate } from "@/domain/dates";
import { Money } from "@/domain/money";
import { DraftActions, MarkPaidForm } from "./invoice-actions";

export async function generateMetadata({ params }: PageProps<"/invoices/[id]">): Promise<Metadata> {
  return { title: `Invoice ${loadOrNotFound((await params).id, getInvoice).number ?? "(draft)"}` };
}

export default async function InvoicePage({ params }: PageProps<"/invoices/[id]">) {
  const invoice = loadOrNotFound((await params).id, getInvoice);
  const { id, customer, lines, totals } = invoice;
  return (
    <>
      <h1>Invoice</h1>
      <div className="parties">
        <section>
          <h2>From</h2>
          <p>
            <strong>{business.name}</strong>
          </p>
          <p>{business.address}</p>
          <p>{business.state}</p>
          <p>GSTIN: {business.gstin}</p>
        </section>
        <section>
          <h2>To</h2>
          <p>
            <Link href={`/customers/${customer.id}`}>{customer.name}</Link>
          </p>
          <p className="address">{customer.address}</p>
          <p>{customer.email}</p>
          <p>{customer.phone}</p>
          <p>GSTIN: {customer.gstin ?? "None"}</p>
        </section>
        <dl className="details">
          <dt>Number</dt>
          <dd>{invoice.number ?? "Draft"}</dd>
          <dt>Status</dt>
          <dd>{statusLabels[invoice.status]}</dd>
          <dt>Issue date</dt>
          <dd>{formatDate(invoice.issueDate)}</dd>
          <dt>Due date</dt>
          <dd>{formatDate(invoice.dueDate)}</dd>
          {invoice.paidOn && (
            <>
              <dt>Paid on</dt>
              <dd>{formatDate(invoice.paidOn)}</dd>
            </>
          )}
        </dl>
      </div>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th className="amount">Quantity</th>
            <th className="amount">Unit price</th>
            <th className="amount">Discount</th>
            <th className="amount">Taxable value</th>
            <th className="amount">GST rate</th>
            <th className="amount">CGST</th>
            <th className="amount">SGST</th>
            <th className="amount">Line total</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => (
            <tr key={index}>
              <td>{line.description}</td>
              <td className="amount">{line.quantity}</td>
              <td className="amount">{Money.of(line.unitPrice).format()}</td>
              <td className="amount">{line.discountPercent}%</td>
              <td className="amount">{line.amounts.taxable.format()}</td>
              <td className="amount">{line.gstRate}%</td>
              <td className="amount">{line.amounts.cgst.format()}</td>
              <td className="amount">{line.amounts.sgst.format()}</td>
              <td className="amount">{line.amounts.total.format()}</td>
            </tr>
          ))}
          {lines.length === 0 && (
            <tr>
              <td colSpan={9} className="empty">
                No lines yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <dl className="details totals">
        <dt>Subtotal</dt>
        <dd>{totals.subtotal.format()}</dd>
        <dt>Total CGST</dt>
        <dd>{totals.cgst.format()}</dd>
        <dt>Total SGST</dt>
        <dd>{totals.sgst.format()}</dd>
        <dt>Grand total</dt>
        <dd>
          <strong>{totals.total.format()}</strong>
        </dd>
      </dl>

      {invoice.status === "draft" && <DraftActions id={id} />}
      {invoice.status === "sent" && <MarkPaidForm id={id} today={getApp().clock.today()} />}
    </>
  );
}
