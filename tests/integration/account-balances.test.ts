import { expect, it } from "vitest";
import type { AppContext } from "@/application/app-context";
import { getAccountBalances } from "@/application/use-cases/get-account-balances";
import { markInvoicePaid } from "@/application/use-cases/mark-invoice-paid";
import { recordExpense } from "@/application/use-cases/record-expense";
import { problemsOf } from "./support/problems-of";
import { addCustomer, addSentInvoice, discountedTiles, officeChairs } from "./support/samples";
import { createTestApp } from "./support/test-app";

/** The report as short text: every account that isn't at zero, then the totals. */
function accountBalancesOf(app: AppContext, asOf: string): string[] {
  const { accounts, totalDebits, totalCredits } = getAccountBalances(app, asOf);
  return [
    ...accounts
      .filter(({ debit, credit }) => !debit.isZero() || !credit.isZero())
      .map(({ name, debit, credit }) => `${name}: Dr ${debit} Cr ${credit}`),
    `Total: Dr ${totalDebits} Cr ${totalCredits}`,
  ];
}

/** An invoice for ₹106.19 sent on the 10th and paid on the 14th, and chairs bought on the 12th. */
function appWithBooks(): AppContext {
  const app = createTestApp({ today: "2026-01-15" });
  const invoice = addSentInvoice(app, addCustomer(app), { lines: [discountedTiles] });
  recordExpense(app, officeChairs);
  markInvoicePaid(app, invoice, "2026-01-14");
  return app;
}

it("shows each account's debit or credit balance, and totals that match", () => {
  // The bank paid out more than came in: 5899.42 - 106.19, so it is on the credit side.
  expect(accountBalancesOf(appWithBooks(), "2026-01-15")).toEqual([
    "Bank: Dr 0.00 Cr 5793.23",
    "Input CGST: Dr 449.96 Cr 0.00",
    "Input SGST: Dr 449.96 Cr 0.00",
    "Output CGST: Dr 0.00 Cr 8.10",
    "Output SGST: Dr 0.00 Cr 8.10",
    "Sales: Dr 0.00 Cr 89.99",
    "Office Supplies: Dr 4999.50 Cr 0.00",
    "Total: Dr 5899.42 Cr 5899.42",
  ]);
});

it("shows the books as they stood at the end of the day asked for", () => {
  const app = appWithBooks();
  const afterSending = [
    "Accounts Receivable: Dr 106.19 Cr 0.00",
    "Output CGST: Dr 0.00 Cr 8.10",
    "Output SGST: Dr 0.00 Cr 8.10",
    "Sales: Dr 0.00 Cr 89.99",
    "Total: Dr 106.19 Cr 106.19",
  ];

  expect(accountBalancesOf(app, "2026-01-09")).toEqual(["Total: Dr 0.00 Cr 0.00"]);
  expect(accountBalancesOf(app, "2026-01-10")).toEqual(afterSending);
  expect(accountBalancesOf(app, "2026-01-11")).toEqual(afterSending);
  expect(accountBalancesOf(app, "2026-01-13").at(-1)).toBe("Total: Dr 6005.61 Cr 6005.61");
});

it("lists the whole chart of accounts, also the accounts at zero", () => {
  expect(getAccountBalances(createTestApp(), "2026-01-15").accounts).toHaveLength(13);
});

it("refuses a date that doesn't exist", () => {
  expect(problemsOf(() => getAccountBalances(createTestApp(), "2026-02-30"))).toEqual({
    asOf: "Enter a date.",
  });
});
