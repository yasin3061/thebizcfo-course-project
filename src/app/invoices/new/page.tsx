import type { Metadata } from "next";
import Link from "next/link";
import { getApp } from "@/app/_composition/app";
import { createInvoiceAction } from "@/app/invoices/actions";
import { emptyLine } from "@/app/invoices/empty-line";
import { InvoiceForm } from "@/app/invoices/invoice-form";
import { listCustomers } from "@/application/use-cases/list-customers";
import { usualDueDate } from "@/domain/invoice";

export const metadata: Metadata = { title: "New invoice" };

export default function NewInvoicePage() {
  const app = getApp();
  const customers = listCustomers(app).map(({ id, name }) => ({ id, name }));
  const today = app.clock.today();
  return (
    <>
      <h1>New invoice</h1>
      {customers.length === 0 ? (
        <p className="empty">
          An invoice needs a customer. <Link href="/customers/new">Add a customer</Link> first.
        </p>
      ) : (
        <InvoiceForm
          action={createInvoiceAction}
          values={{
            customerId: "",
            issueDate: today,
            dueDate: usualDueDate(today),
            lines: [emptyLine],
          }}
          customers={customers}
          cancelHref="/invoices"
        />
      )}
    </>
  );
}
