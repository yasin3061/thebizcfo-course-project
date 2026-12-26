"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { resultOrProblems } from "@/app/_components/result-or-problems";
import { getApp } from "@/app/_composition/app";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { deleteDraftInvoice } from "@/application/use-cases/delete-draft-invoice";
import { markInvoicePaid } from "@/application/use-cases/mark-invoice-paid";
import { sendInvoice } from "@/application/use-cases/send-invoice";
import { updateDraftInvoice } from "@/application/use-cases/update-draft-invoice";
import type { Problems } from "@/domain/errors";
import type { TypedInvoiceDraft } from "@/domain/invoice";

// Only the shape of what the screens send. The rules about invoices are in `domain/invoice.ts`.
const invoiceForm = z.object({
  customerId: z.string(),
  issueDate: z.string(),
  dueDate: z.string(),
  lines: z.array(
    z.object({
      description: z.string(),
      quantity: z.string(),
      unitPrice: z.string(),
      discountPercent: z.string(),
      gstRate: z.string(),
    }),
  ),
});
const invoiceId = z.number().int().positive();
const paidForm = z.object({ paidOn: z.string() });

export type InvoiceFormValues = z.infer<typeof invoiceForm>;

export async function createInvoiceAction(
  _previous: Problems,
  values: InvoiceFormValues,
): Promise<Problems> {
  const draft = toDraft(values);
  const { result: invoice, problems } = resultOrProblems(() => createDraftInvoice(getApp(), draft));
  if (problems) return problems;
  redirect(`/invoices/${invoice.id}`);
}

export async function updateInvoiceAction(
  id: number,
  _previous: Problems,
  values: InvoiceFormValues,
): Promise<Problems> {
  const draft = toDraft(values);
  const { problems } = resultOrProblems(() =>
    updateDraftInvoice(getApp(), invoiceId.parse(id), draft),
  );
  if (problems) return problems;
  redirect(`/invoices/${id}`);
}

export async function deleteInvoiceAction(id: number): Promise<Problems> {
  const { problems } = resultOrProblems(() => deleteDraftInvoice(getApp(), invoiceId.parse(id)));
  if (problems) return problems;
  redirect("/invoices");
}

export async function sendInvoiceAction(id: number): Promise<Problems> {
  const { problems } = resultOrProblems(() => sendInvoice(getApp(), invoiceId.parse(id)));
  if (problems) return problems;
  redirect(`/invoices/${id}`);
}

export async function markPaidAction(
  id: number,
  _previous: Problems,
  formData: FormData,
): Promise<Problems> {
  const { paidOn } = paidForm.parse(Object.fromEntries(formData));
  const { problems } = resultOrProblems(() =>
    markInvoicePaid(getApp(), invoiceId.parse(id), paidOn),
  );
  if (problems) return problems;
  redirect(`/invoices/${id}`);
}

function toDraft(values: InvoiceFormValues): TypedInvoiceDraft {
  const { customerId, ...draft } = invoiceForm.parse(values);
  // "Choose a customer" on the form is an empty value, which becomes 0: a customer nobody has.
  return { ...draft, customerId: Number(customerId) };
}
