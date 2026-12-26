import type { Metadata } from "next";
import Link from "next/link";
import { loadOrNotFound } from "@/app/_components/load-or-not-found";
import { InvoiceTable } from "@/app/invoices/invoice-table";
import { getCustomer } from "@/application/use-cases/get-customer";

export async function generateMetadata({
  params,
}: PageProps<"/customers/[id]">): Promise<Metadata> {
  return { title: loadOrNotFound((await params).id, getCustomer).name };
}

export default async function CustomerPage({ params }: PageProps<"/customers/[id]">) {
  const customer = loadOrNotFound((await params).id, getCustomer);
  return (
    <>
      <div className="page-heading">
        <h1>{customer.name}</h1>
        <Link href={`/customers/${customer.id}/edit`} className="button">
          Edit customer
        </Link>
      </div>
      <dl className="details">
        <dt>Outstanding</dt>
        <dd>{customer.outstanding.format()}</dd>
        <dt>Email</dt>
        <dd>{customer.email}</dd>
        <dt>Phone</dt>
        <dd>{customer.phone}</dd>
        <dt>Address</dt>
        <dd className="address">{customer.address}</dd>
        <dt>GSTIN</dt>
        <dd>{customer.gstin ?? "None"}</dd>
      </dl>
      <h2>Invoices</h2>
      {customer.invoices.length > 0 ? (
        <InvoiceTable invoices={customer.invoices} />
      ) : (
        <p className="empty">No invoices for this customer yet.</p>
      )}
    </>
  );
}
