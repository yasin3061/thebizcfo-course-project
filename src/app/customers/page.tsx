import type { Metadata } from "next";
import Link from "next/link";
import { getApp } from "@/app/_composition/app";
import { listCustomers } from "@/application/use-cases/list-customers";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  const customers = listCustomers(getApp());
  return (
    <>
      <div className="page-heading">
        <h1>Customers</h1>
        <Link href="/customers/new" className="button">
          + New customer
        </Link>
      </div>
      {customers.length === 0 ? (
        <p className="empty">No customers yet. Add your first one.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th className="amount">Outstanding</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>
                  <Link href={`/customers/${customer.id}`}>{customer.name}</Link>
                </td>
                <td>{customer.email}</td>
                <td>{customer.phone}</td>
                <td className="amount">{customer.outstanding.format()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
