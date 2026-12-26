import type { Metadata } from "next";
import { createCustomerAction } from "@/app/customers/actions";
import { CustomerForm } from "@/app/customers/customer-form";

export const metadata: Metadata = { title: "Add customer" };

export default function NewCustomerPage() {
  return (
    <>
      <h1>Add customer</h1>
      <CustomerForm
        action={createCustomerAction}
        values={{ name: "", email: "", phone: "", address: "", gstin: "" }}
        cancelHref="/customers"
      />
    </>
  );
}
