import { expect, it } from "vitest";
import { exportJournalCsv } from "@/application/use-cases/export-journal-csv";
import { exportProfitAndLossCsv } from "@/application/use-cases/export-profit-and-loss-csv";
import { markInvoicePaid } from "@/application/use-cases/mark-invoice-paid";
import { recordExpense } from "@/application/use-cases/record-expense";
import { problemsOf } from "./support/problems-of";
import { addCustomer, addSentInvoice, discountedTiles, officeChairs } from "./support/samples";
import { createTestApp } from "./support/test-app";

const january = { from: "2026-01-01", to: "2026-01-31" };
const JOURNAL_HEADER = "date,entry no,description,account code,account name,debit,credit";

it("writes the journal with one row per line, oldest entry first", () => {
  const app = createTestApp({ today: "2026-01-15" });
  const invoice = addSentInvoice(app, addCustomer(app), { lines: [discountedTiles] });
  markInvoicePaid(app, invoice, "2026-01-14");
  recordExpense(app, officeChairs);

  expect(exportJournalCsv(app, january)).toBe(
    [
      JOURNAL_HEADER,
      "2026-01-10,1,Invoice INV-0001 to Sharma Traders,1100,Accounts Receivable,106.19,0.00",
      "2026-01-10,1,Invoice INV-0001 to Sharma Traders,4000,Sales,0.00,89.99",
      "2026-01-10,1,Invoice INV-0001 to Sharma Traders,2200,Output CGST,0.00,8.10",
      "2026-01-10,1,Invoice INV-0001 to Sharma Traders,2210,Output SGST,0.00,8.10",
      "2026-01-12,3,Expense paid to Pune Furniture: Two office chairs,5200,Office Supplies,4999.50,0.00",
      "2026-01-12,3,Expense paid to Pune Furniture: Two office chairs,1200,Input CGST,449.96,0.00",
      "2026-01-12,3,Expense paid to Pune Furniture: Two office chairs,1210,Input SGST,449.96,0.00",
      "2026-01-12,3,Expense paid to Pune Furniture: Two office chairs,1000,Bank,0.00,5899.42",
      "2026-01-14,2,Payment for INV-0001 from Sharma Traders,1000,Bank,106.19,0.00",
      "2026-01-14,2,Payment for INV-0001 from Sharma Traders,1100,Accounts Receivable,0.00,106.19",
      "",
    ].join("\r\n"),
  );
});

it("writes only the journal entries in the date range, both end dates included", () => {
  const app = createTestApp({ today: "2026-01-31" });
  for (const date of ["2026-01-09", "2026-01-10", "2026-01-12", "2026-01-13"]) {
    recordExpense(app, { ...officeChairs, date });
  }

  const rows = exportJournalCsv(app, { from: "2026-01-10", to: "2026-01-12" }).split("\r\n");

  expect([...new Set(rows.slice(1, -1).map((row) => row.slice(0, 10)))]).toEqual([
    "2026-01-10",
    "2026-01-12",
  ]);
  expect(exportJournalCsv(app, { from: "2025-01-01", to: "2025-12-31" })).toBe(
    `${JOURNAL_HEADER}\r\n`,
  );
});

it("quotes text that has a comma, a quote or a line break in it", () => {
  const app = createTestApp();
  recordExpense(app, {
    ...officeChairs,
    vendor: 'Rao, "Sons" & Co',
    description: "Chairs\nand a desk",
    gstRate: "0",
  });

  expect(exportJournalCsv(app, january)).toContain(
    '\r\n2026-01-12,1,"Expense paid to Rao, ""Sons"" & Co: Chairs\nand a desk",1000,Bank,0.00,4999.50\r\n',
  );
});

it("writes the P&L with one row per account and the net profit, a loss as a plain number", () => {
  const app = createTestApp();
  addSentInvoice(app, addCustomer(app));
  recordExpense(app, { ...officeChairs, category: "Rent", amount: "125000.50" });

  expect(exportProfitAndLossCsv(app, january)).toBe(
    [
      "account code,account name,type,amount",
      "4000,Sales,Income,10000.00",
      "5000,Rent,Expense,125000.50",
      "5100,Salaries,Expense,0.00",
      "5200,Office Supplies,Expense,0.00",
      "5300,Travel,Expense,0.00",
      "5400,Utilities,Expense,0.00",
      ",Net profit,,-115000.50",
      "",
    ].join("\r\n"),
  );
});

it("refuses a date range that can't be right", () => {
  const app = createTestApp();
  const backwards = { from: "2026-01-31", to: "2026-01-01" };
  const problems = { to: "Enter a last date on or after the first date." };

  expect(problemsOf(() => exportJournalCsv(app, backwards))).toEqual(problems);
  expect(problemsOf(() => exportProfitAndLossCsv(app, backwards))).toEqual(problems);
});
