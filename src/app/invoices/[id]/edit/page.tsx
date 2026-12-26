import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { loadOrNotFound } from "@/app/_components/load-or-not-found";
import { updateInvoiceAction } from "@/app/invoices/actions";
import { InvoiceForm } from "@/app/invoices/invoice-form";
import { getInvoiceToEdit } from "@/application/use-cases/get-invoice-to-edit";

export const metadata: Metadata = { title: "Edit draft invoice" };

export default async function EditInvoicePage({ params }: PageProps<"/invoices/[id]/edit">) {
  const { invoice, customers } = loadOrNotFound((await params).id, getInvoiceToEdit);
  if (invoice.status !== "draft") redirect(`/invoices/${invoice.id}`);
  return (
    <>
      <h1>Edit draft invoice</h1>
      <InvoiceForm
        action={updateInvoiceAction.bind(null, invoice.id)}
        values={{
          customerId: String(invoice.customerId),
          issueDate: invoice.issueDate,
          dueDate: invoice.dueDate,
          lines: invoice.lines.map(
            ({ description, quantity, unitPrice, discountPercent, gstRate }) => ({
              description,
              quantity,
              unitPrice,
              discountPercent,
              gstRate,
            }),
          ),
        }}
        customers={customers.map(({ id, name }) => ({ id, name }))}
        cancelHref={`/invoices/${invoice.id}`}
      />
    </>
  );
}
