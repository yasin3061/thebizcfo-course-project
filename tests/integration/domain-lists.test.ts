// The domain owns these lists, and the database repeats them in its CHECKs and its accounts. These
// tests fail when a value is added to the domain without a migration that lets it be stored.
import { expect, it } from "vitest";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { getInvoice } from "@/application/use-cases/get-invoice";
import { recordExpense } from "@/application/use-cases/record-expense";
import { EXPENSE_CATEGORIES } from "@/domain/expense";
import { GST_RATES } from "@/domain/gst";
import { balancesOf } from "./support/books";
import { addCustomer, designWork, draftFor, officeChairs } from "./support/samples";
import { createTestApp } from "./support/test-app";

it.each(GST_RATES)("stores a GST rate of %s%% on an invoice and on an expense", (gstRate) => {
  const app = createTestApp();

  const lines = [{ ...designWork, gstRate }];
  const { id } = createDraftInvoice(app, draftFor(addCustomer(app), { lines }));

  expect(getInvoice(app, id).lines[0]?.gstRate).toBe(gstRate);
  expect(recordExpense(app, { ...officeChairs, gstRate }).gstRate).toBe(gstRate);
});

it.each(EXPENSE_CATEGORIES)("stores %s and books it to the account of that name", (category) => {
  const app = createTestApp();

  recordExpense(app, { ...officeChairs, category, amount: "250", gstRate: "0" });

  expect(balancesOf(app)).toEqual(["Bank -250.00", `${category} 250.00`]);
});
