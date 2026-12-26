"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";
import { Field } from "@/app/_components/field";
import { deleteInvoiceAction, markPaidAction, sendInvoiceAction } from "@/app/invoices/actions";

/** What can be done with a draft: send it, edit it or delete it. */
export function DraftActions({ id }: { readonly id: number }) {
  const [sendProblems, send, isSending] = useActionState(sendInvoiceAction.bind(null, id), {});
  const [deleteProblems, remove, isDeleting] = useActionState(
    deleteInvoiceAction.bind(null, id),
    {},
  );
  const isBusy = isSending || isDeleting;
  const problem = Object.values({ ...sendProblems, ...deleteProblems }).join(" ");

  function confirmDelete(event: FormEvent) {
    if (!window.confirm("Delete this draft? You can't get it back.")) event.preventDefault();
  }

  return (
    <>
      <div className="form-actions">
        <form action={send}>
          <button type="submit" className="button" disabled={isBusy}>
            Send invoice
          </button>
        </form>
        <Link href={`/invoices/${id}/edit`} className="button-secondary">
          Edit draft
        </Link>
        <form action={remove} onSubmit={confirmDelete}>
          <button type="submit" className="button-secondary" disabled={isBusy}>
            Delete draft
          </button>
        </form>
      </div>
      <p className="hint">Sending gives the invoice its number and locks it.</p>
      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}
    </>
  );
}

interface MarkPaidFormProps {
  readonly id: number;
  readonly today: string;
}

/** Records that a sent invoice was paid in full. */
export function MarkPaidForm({ id, today }: MarkPaidFormProps) {
  const [problems, markPaid, isSaving] = useActionState(markPaidAction.bind(null, id), {});
  const [paidOn, setPaidOn] = useState(today);
  return (
    <form action={markPaid} className="inline-form">
      <Field name="paidOn" label="Paid on" problem={problems.paidOn ?? problems.status}>
        {(box) => (
          <input
            type="date"
            {...box}
            value={paidOn}
            onChange={(event) => setPaidOn(event.target.value)}
          />
        )}
      </Field>
      <button type="submit" className="button" disabled={isSaving}>
        Mark as paid
      </button>
    </form>
  );
}
