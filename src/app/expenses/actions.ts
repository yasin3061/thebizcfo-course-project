"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { resultOrProblems } from "@/app/_components/result-or-problems";
import { getApp } from "@/app/_composition/app";
import { recordExpense } from "@/application/use-cases/record-expense";
import type { Problems } from "@/domain/errors";

// Only the shape of the form. The rules about expenses are in `domain/expense.ts`.
const expenseForm = z.object({
  date: z.string(),
  vendor: z.string(),
  category: z.string(),
  description: z.string(),
  amount: z.string(),
  gstRate: z.string(),
});

export type ExpenseFormValues = z.infer<typeof expenseForm>;

export async function recordExpenseAction(
  _previous: Problems,
  values: ExpenseFormValues,
): Promise<Problems> {
  const typed = expenseForm.parse(values);
  const { result: expense, problems } = resultOrProblems(() => recordExpense(getApp(), typed));
  if (problems) return problems;
  redirect(`/expenses/${expense.id}`);
}
