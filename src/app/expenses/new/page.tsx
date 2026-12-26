import type { Metadata } from "next";
import { getApp } from "@/app/_composition/app";
import { ExpenseForm } from "@/app/expenses/expense-form";

export const metadata: Metadata = { title: "New expense" };

export default function NewExpensePage() {
  return (
    <>
      <h1>New expense</h1>
      <ExpenseForm today={getApp().clock.today()} />
    </>
  );
}
