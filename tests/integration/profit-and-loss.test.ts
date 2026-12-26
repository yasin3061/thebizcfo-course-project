import { expect, it } from "vitest";
import type { AppContext } from "@/application/app-context";
import { getProfitAndLoss } from "@/application/use-cases/get-profit-and-loss";
import { recordExpense } from "@/application/use-cases/record-expense";
import { problemsOf } from "./support/problems-of";
import {
  addCustomer,
  addSentInvoice,
  designWork,
  discountedTiles,
  officeChairs,
} from "./support/samples";
import { createTestApp } from "./support/test-app";

const january = { from: "2026-01-01", to: "2026-01-31" };

/** The report as short text, one line per row the owner sees. */
function profitAndLossOf(app: AppContext, period = january): string[] {
  const report = getProfitAndLoss(app, period);
  return [
    ...report.income.map((account) => `${account.name} ${account.balance}`),
    `Total income ${report.totalIncome}`,
    ...report.expenses.map((account) => `${account.name} ${account.balance}`),
    `Total expenses ${report.totalExpenses}`,
    `Net profit ${report.netProfit}`,
  ];
}

it("shows income, every expense account and the net profit, all before GST", () => {
  const app = createTestApp();
  addSentInvoice(app, addCustomer(app), { lines: [designWork, discountedTiles] });
  recordExpense(app, officeChairs);
  recordExpense(app, { ...officeChairs, category: "Rent", amount: "2500", gstRate: "0" });

  expect(profitAndLossOf(app)).toEqual([
    "Sales 10089.99",
    "Total income 10089.99",
    "Rent 2500.00",
    "Salaries 0.00",
    "Office Supplies 4999.50",
    "Travel 0.00",
    "Utilities 0.00",
    "Total expenses 7499.50",
    "Net profit 2590.49",
  ]);
});

it("counts both end dates of the range, and nothing outside it", () => {
  const app = createTestApp({ today: "2026-02-15" });
  const customer = addCustomer(app);
  const onEachDay = { "2025-12-31": "1", "2026-01-01": "20", "2026-01-31": "300" };
  for (const [issueDate, unitPrice] of Object.entries(onEachDay)) {
    addSentInvoice(app, customer, { issueDate, lines: [{ ...designWork, unitPrice }] });
    recordExpense(app, { ...officeChairs, date: issueDate, amount: `${unitPrice}.25` });
  }
  addSentInvoice(app, customer, { issueDate: "2026-02-01" });

  const report = getProfitAndLoss(app, january);

  expect(report.totalIncome.toString()).toBe("320.00");
  expect(report.totalExpenses.toString()).toBe("320.50");
  expect(report.netProfit.toString()).toBe("-0.50");
});

it.each([
  [{ from: "", to: "2026-01-31" }, { from: "Enter the first date." }],
  [{ from: "2026-01-01", to: "2026-02-30" }, { to: "Enter the last date." }],
  [
    { from: "2026-01-31", to: "2026-01-01" },
    { to: "Enter a last date on or after the first date." },
  ],
])("refuses the range %j", (period, problems) => {
  expect(problemsOf(() => getProfitAndLoss(createTestApp(), period))).toEqual(problems);
});
