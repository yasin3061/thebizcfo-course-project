import type { Metadata } from "next";
import Link from "next/link";
import { getApp } from "@/app/_composition/app";
import { ExpenseTable } from "@/app/expenses/expense-table";
import { InvoiceTable } from "@/app/invoices/invoice-table";
import { getDashboard } from "@/application/use-cases/get-dashboard";
import { business } from "@/domain/business";
import type { Money } from "@/domain/money";

// The root layout only adds the business name to the titles of the screens below it.
export const metadata: Metadata = { title: { absolute: `Dashboard | ${business.name}` } };

export default function DashboardPage() {
  const dashboard = getDashboard(getApp());
  return (
    <>
      <h1>Dashboard</h1>
      <dl className="cards">
        <Card title="Outstanding receivables" amount={dashboard.receivables} />
        <Card title="Cash (Bank)" amount={dashboard.cash} />
        <Card title="Income this month" amount={dashboard.incomeThisMonth} />
      </dl>
      <h2>Recent invoices</h2>
      {dashboard.recentInvoices.length > 0 ? (
        <InvoiceTable invoices={dashboard.recentInvoices} />
      ) : (
        <p className="empty">
          No invoices yet. <Link href="/invoices/new">Make your first one.</Link>
        </p>
      )}
      <h2>Recent expenses</h2>
      {dashboard.recentExpenses.length > 0 ? (
        <ExpenseTable expenses={dashboard.recentExpenses} />
      ) : (
        <p className="empty">
          No expenses yet. <Link href="/expenses/new">Record your first one.</Link>
        </p>
      )}
    </>
  );
}

function Card({ title, amount }: { readonly title: string; readonly amount: Money }) {
  return (
    <div className="card">
      <dt>{title}</dt>
      <dd>{amount.format()}</dd>
    </div>
  );
}
