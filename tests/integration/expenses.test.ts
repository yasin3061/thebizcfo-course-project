import { expect, it } from "vitest";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { getExpense } from "@/application/use-cases/get-expense";
import { listExpenses } from "@/application/use-cases/list-expenses";
import { listJournalEntries } from "@/application/use-cases/list-journal-entries";
import { markInvoicePaid } from "@/application/use-cases/mark-invoice-paid";
import { recordExpense } from "@/application/use-cases/record-expense";
import { sendInvoice } from "@/application/use-cases/send-invoice";
import { NotFoundError } from "@/domain/errors";
import { withBrokenJournal } from "./support/broken-journal";
import { balancesOf, booksOf, journalOf } from "./support/books";
import { problemsOf } from "./support/problems-of";
import { addCustomer, draftFor, officeChairs } from "./support/samples";
import { createTestApp } from "./support/test-app";

it("records an expense: it shows its tax and is paid from the bank", () => {
  const app = createTestApp();

  const { id } = recordExpense(app, officeChairs);

  const { amounts, ...details } = getExpense(app, id);
  expect(details).toEqual({ id, ...officeChairs });
  expect([amounts.taxable, amounts.cgst, amounts.sgst, amounts.total].join(" ")).toBe(
    "4999.50 449.96 449.96 5899.42",
  );
  expect(journalOf(app)).toEqual([
    "2026-01-12 Expense paid to Pune Furniture: Two office chairs: " +
      "Dr Office Supplies 4999.50 / Dr Input CGST 449.96 / Dr Input SGST 449.96 / Cr Bank 5899.42",
  ]);
  expect(balancesOf(app)).toEqual([
    "Bank -5899.42",
    "Input CGST 449.96",
    "Input SGST 449.96",
    "Office Supplies 4999.50",
  ]);
  expect(booksOf(app)).toEqual({ debits: "0.00", credits: "0.00" });
});

it.each([
  ["Rent", "Rent"],
  ["Salaries", "Salaries"],
  ["Office Supplies", "Office Supplies"],
  ["Travel", "Travel"],
  ["Utilities", "Utilities"],
])("books %s to its own account, without tax lines at 0%%", (category, account) => {
  const app = createTestApp();

  recordExpense(app, { ...officeChairs, category, amount: "250", gstRate: "0" });

  expect(balancesOf(app)).toEqual(["Bank -250.00", `${account} 250.00`]);
});

it("tidies what was typed", () => {
  const app = createTestApp();

  const { id } = recordExpense(app, {
    ...officeChairs,
    vendor: "  Pune Furniture ",
    description: " Two office chairs ",
    amount: " 4999.50 ",
  });

  expect(getExpense(app, id)).toMatchObject(officeChairs);
});

const amountProblem = "Enter an amount above 0, like 1500 or 1500.50, without commas.";
it.each([
  ["date", "", "Enter the date of the expense."],
  ["date", "2026-02-30", "Enter the date of the expense."],
  ["date", "2026-01-16", "Enter today's date or an earlier one."],
  ["vendor", " ", "Enter who was paid."],
  ["category", "", "Choose a category."],
  ["category", "Snacks", "Choose a category."],
  ["description", " ", "Enter a description."],
  ["amount", "", amountProblem],
  ["amount", "0.00", amountProblem],
  ["amount", "-5", amountProblem],
  ["amount", "1,500", amountProblem],
  ["amount", "10.005", amountProblem],
  ["gstRate", "10", "Choose a GST rate: 0, 5, 12, 18 or 28."],
])("refuses an expense whose %s is %j", (field, typed, message) => {
  const app = createTestApp({ today: "2026-01-15" });

  expect(problemsOf(() => recordExpense(app, { ...officeChairs, [field]: typed }))).toEqual({
    [field]: message,
  });

  expect(journalOf(app)).toEqual([]);
});

it("names everything that is wrong at once", () => {
  const nothing = {
    date: "",
    vendor: "",
    category: "",
    description: "",
    amount: "",
    gstRate: "",
  };

  const problems = problemsOf(() => recordExpense(createTestApp(), nothing));

  expect(Object.keys(problems)).toEqual(Object.keys(nothing));
});

it("saves nothing when the journal entry can't be saved", () => {
  const app = createTestApp();

  expect(() => recordExpense(withBrokenJournal(app), officeChairs)).toThrow("disk full");

  expect(listExpenses(app).expenses).toEqual([]);
  expect(journalOf(app)).toEqual([]);
});

it("says so when the expense doesn't exist", () => {
  expect(() => getExpense(createTestApp(), 99)).toThrow(NotFoundError);
});

it("links the journal entry to its expense", () => {
  const app = createTestApp();
  const { id } = recordExpense(app, officeChairs);

  expect(listJournalEntries(app).map((entry) => entry.source)).toEqual([{ type: "expense", id }]);
});

/** Five expenses over three months, recorded out of date order. */
function appWithExpenses() {
  const app = createTestApp({ today: "2026-01-31" });
  const record = (date: string, category: string, description: string) =>
    recordExpense(app, { ...officeChairs, date, category, description });
  record("2025-12-31", "Rent", "December rent");
  record("2026-01-31", "Rent", "January rent");
  record("2025-11-30", "Travel", "Train to Mumbai");
  record("2026-01-01", "Travel", "Taxi");
  record("2026-01-01", "Office Supplies", "Paper");
  return app;
}

const descriptions = (expenses: ReturnType<typeof listExpenses>["expenses"]) =>
  expenses.map((expense) => expense.description);

it("lists expenses newest first, each with its tax and total", () => {
  const { expenses } = listExpenses(appWithExpenses());

  expect(descriptions(expenses)).toEqual([
    "January rent",
    "Paper",
    "Taxi",
    "December rent",
    "Train to Mumbai",
  ]);
  expect(expenses[0]?.amounts.total.format()).toBe("₹5,899.42");
});

it("filters expenses by category, by month and by both", () => {
  const app = appWithExpenses();

  expect(descriptions(listExpenses(app, { category: "Rent" }).expenses)).toEqual([
    "January rent",
    "December rent",
  ]);
  expect(descriptions(listExpenses(app, { month: "2026-01" }).expenses)).toEqual([
    "January rent",
    "Paper",
    "Taxi",
  ]);
  expect(descriptions(listExpenses(app, { month: "2025-12" }).expenses)).toEqual(["December rent"]);
  expect(
    descriptions(listExpenses(app, { category: "Travel", month: "2026-01" }).expenses),
  ).toEqual(["Taxi"]);
  expect(listExpenses(app, { category: "Utilities" }).expenses).toEqual([]);
});

it("offers the months that have expenses, newest first", () => {
  expect(listExpenses(appWithExpenses(), { month: "2025-12" })).toMatchObject({
    months: ["2026-01", "2025-12", "2025-11"],
    month: "2025-12",
  });
});

it("lists every month when asked for one without expenses", () => {
  const { expenses, month } = listExpenses(appWithExpenses(), { month: "2024-01" });

  expect(month).toBeUndefined();
  expect(expenses).toHaveLength(5);
});

it("keeps the books balanced alongside invoices", () => {
  const app = createTestApp();
  const { id } = createDraftInvoice(app, draftFor(addCustomer(app)));
  sendInvoice(app, id);
  markInvoicePaid(app, id, "2026-01-14");
  recordExpense(app, officeChairs);

  // Bank 11,800.00 - 5,899.42, input tax 899.92 and supplies 4,999.50 against sales and its tax.
  expect(balancesOf(app)).toContain("Bank 5900.58");
  expect(booksOf(app)).toEqual({ debits: "11800.00", credits: "11800.00" });
});
