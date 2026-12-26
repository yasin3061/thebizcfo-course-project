import { expect, it } from "vitest";
import type { AppContext } from "@/application/app-context";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { getDashboard } from "@/application/use-cases/get-dashboard";
import { markInvoicePaid } from "@/application/use-cases/mark-invoice-paid";
import { recordExpense } from "@/application/use-cases/record-expense";
import { createFixedClock } from "@/infrastructure/clock";
import {
  addCustomer,
  addSentInvoice,
  designWork,
  discountedTiles,
  draftFor,
  officeChairs,
} from "./support/samples";
import { createTestApp } from "./support/test-app";

function figuresOf(app: AppContext): string[] {
  const { receivables, cash, incomeThisMonth } = getDashboard(app);
  return [`Receivables ${receivables}`, `Cash ${cash}`, `Income ${incomeThisMonth}`];
}

it("shows zeros and empty lists before anything has happened", () => {
  const app = createTestApp();

  expect(figuresOf(app)).toEqual(["Receivables 0.00", "Cash 0.00", "Income 0.00"]);
  expect(getDashboard(app)).toMatchObject({ recentInvoices: [], recentExpenses: [] });
});

it("shows what customers owe, the money in the bank and this month's sales before GST", () => {
  const app = createTestApp({ today: "2026-01-15" });
  const customer = addCustomer(app);
  const paid = addSentInvoice(app, customer);
  markInvoicePaid(app, paid, "2026-01-14");
  addSentInvoice(app, customer, { lines: [discountedTiles] });
  createDraftInvoice(app, draftFor(customer));
  recordExpense(app, officeChairs);

  expect(figuresOf(app)).toEqual([
    "Receivables 106.19",
    "Cash 5900.58", // 11800.00 came in and 5899.42 went out
    "Income 10089.99",
  ]);
});

it("counts income for the whole of the current calendar month and no other", () => {
  // Sent by 1 March, then looked at as on 10 February.
  const app = createTestApp({ today: "2028-03-01" });
  const customer = addCustomer(app);
  const onEachDay = {
    "2028-01-31": "1",
    "2028-02-01": "20",
    "2028-02-29": "300",
    "2028-03-01": "4000",
    "2027-02-10": "50000",
  };
  for (const [issueDate, unitPrice] of Object.entries(onEachDay)) {
    addSentInvoice(app, customer, { issueDate, lines: [{ ...designWork, unitPrice }] });
  }

  const inFebruary = { ...app, clock: createFixedClock("2028-02-10") };
  expect(getDashboard(inFebruary).incomeThisMonth.toString()).toBe("320.00");
});

it("lists the 5 most recent invoices and expenses, newest first", () => {
  const app = createTestApp({ today: "2026-01-15" });
  const customer = addCustomer(app);
  for (const day of ["03", "07", "01", "06", "02", "05"]) {
    createDraftInvoice(app, draftFor(customer, { issueDate: `2026-01-${day}` }));
    recordExpense(app, { ...officeChairs, date: `2026-01-${day}` });
  }

  const { recentInvoices, recentExpenses } = getDashboard(app);

  const newest = ["2026-01-07", "2026-01-06", "2026-01-05", "2026-01-03", "2026-01-02"];
  expect(recentInvoices.map((invoice) => invoice.issueDate)).toEqual(newest);
  expect(recentExpenses.map((expense) => expense.date)).toEqual(newest);
  expect(recentInvoices[0]?.customer.name).toBe("Sharma Traders");
  expect(recentInvoices[0]?.totals.total.toString()).toBe("11800.00");
  expect(recentExpenses[0]?.amounts.total.toString()).toBe("5899.42");
});
