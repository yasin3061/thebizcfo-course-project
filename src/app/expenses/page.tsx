import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { getApp } from "@/app/_composition/app";
import { listExpenses } from "@/application/use-cases/list-expenses";
import { EXPENSE_CATEGORIES } from "@/domain/expense";
import { ExpenseFilter } from "./expense-filter";
import { ExpenseTable } from "./expense-table";

export const metadata: Metadata = { title: "Expenses" };

// A category in the address that isn't one of ours shows every category.
const categoryFilter = z.enum(EXPENSE_CATEGORIES).optional().catch(undefined);
// In the same way, a month without any expenses shows every month.
const monthFilter = z.string().optional().catch(undefined);

export default async function ExpensesPage({ searchParams }: PageProps<"/expenses">) {
  const asked = await searchParams;
  const category = categoryFilter.parse(asked.category);
  const { expenses, months, month } = listExpenses(getApp(), {
    category,
    month: monthFilter.parse(asked.month),
  });
  return (
    <>
      <div className="page-heading">
        <h1>Expenses</h1>
        <Link href="/expenses/new" className="button">
          New expence
        </Link>
      </div>
      {months.length === 0 ? (
        <p className="empty">No expenses yet. Record your first one.</p>
      ) : (
        <ExpenseFilter category={category} month={month} months={months} />
      )}
      {months.length > 0 && expenses.length === 0 && (
        <p className="empty">No expenses match this filter.</p>
      )}
      {expenses.length > 0 && <ExpenseTable expenses={expenses} />}
    </>
  );
}
