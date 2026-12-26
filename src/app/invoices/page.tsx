import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { getApp } from "@/app/_composition/app";
import { listInvoices } from "@/application/use-cases/list-invoices";
import { INVOICE_STATUSES } from "@/domain/invoice";
import { InvoiceTable } from "./invoice-table";
import { statusLabels } from "./status-label";

export const metadata: Metadata = { title: "Invoices" };

// A status in the address that isn't one of ours shows every invoice.
const statusFilter = z.enum(INVOICE_STATUSES).optional().catch(undefined);

export default async function InvoicesPage({ searchParams }: PageProps<"/invoices">) {
  const status = statusFilter.parse((await searchParams).status);
  const invoices = listInvoices(getApp(), { status });
  return (
    <>
      <div className="page-heading">
        <h1>Invoices</h1>
        <Link href="/invoices/new" className="button">
          New invoice
        </Link>
      </div>
      <nav aria-label="Status" className="filter">
        <Link href="/invoices" aria-current={status ? undefined : "page"}>
          All
        </Link>
        {INVOICE_STATUSES.map((each) => (
          <Link
            key={each}
            href={`/invoices?status=${each}`}
            aria-current={status === each ? "page" : undefined}
          >
            {statusLabels[each]}
          </Link>
        ))}
      </nav>
      {invoices.length > 0 ? (
        <InvoiceTable invoices={invoices} />
      ) : (
        <p className="empty">
          {status ? `No ${status} invoices.` : "No invoices yet. Make your first one."}
        </p>
      )}
    </>
  );
}
