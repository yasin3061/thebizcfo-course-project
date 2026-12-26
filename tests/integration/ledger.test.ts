import { expect, it } from "vitest";
import { listAccounts } from "@/application/use-cases/list-accounts";
import { createTestApp } from "./support/test-app";

it("shows the chart of accounts in code order, each with its type and balance", () => {
  const accounts = listAccounts(createTestApp()).map(
    ({ code, name, type, balance }) => `${code} ${name} | ${type} | ${balance.format()}`,
  );

  expect(accounts).toEqual([
    "1000 Bank | Asset | ₹0.00",
    "1100 Accounts Receivable | Asset | ₹0.00",
    "1200 Input CGST | Asset | ₹0.00",
    "1210 Input SGST | Asset | ₹0.00",
    "2200 Output CGST | Liability | ₹0.00",
    "2210 Output SGST | Liability | ₹0.00",
    "3000 Owner's Capital | Equity | ₹0.00",
    "4000 Sales | Income | ₹0.00",
    "5000 Rent | Expense | ₹0.00",
    "5100 Salaries | Expense | ₹0.00",
    "5200 Office Supplies | Expense | ₹0.00",
    "5300 Travel | Expense | ₹0.00",
    "5400 Utilities | Expense | ₹0.00",
  ]);
});
