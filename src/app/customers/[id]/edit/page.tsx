import type { Metadata } from "next";
import { loadOrNotFound } from "@/app/_components/load-or-not-found";
import { updateCustomerAction } from "@/app/customers/actions";
import { CustomerForm } from "@/app/customers/customer-form";
import { getCustomer } from "@/application/use-cases/get-customer";

export const metadata: Metadata = { title: "Edit customer" };

export default async function EditCustomerPage({ params }: PageProps<"/customers/[id]/edit">) {
  const { id, name, email, phone, address, gstin } = loadOrNotFound((await params).id, getCustomer);
  return (
    <>
      <h1>Edit customer</h1>
      <CustomerForm
        action={updateCustomerAction.bind(null, id)}
        values={{ name, email, phone, address, gstin: gstin ?? "" }}
        cancelHref={`/customers/${id}`}
      />
    </>
  );
}
