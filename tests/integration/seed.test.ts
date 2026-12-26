import { describe, expect, it } from "vitest";
import { getAccountBalances } from "@/application/use-cases/get-account-balances";
import { getDashboard } from "@/application/use-cases/get-dashboard";
import { listCustomers } from "@/application/use-cases/list-customers";
import { listExpenses } from "@/application/use-cases/list-expenses";
import { listInvoices } from "@/application/use-cases/list-invoices";
import { listJournalEntries } from "@/application/use-cases/list-journal-entries";
import { recordExpense } from "@/application/use-cases/record-expense";
import { EXPENSE_CATEGORIES } from "@/domain/expense";
import { GST_RATES } from "@/domain/gst";
import { Money } from "@/domain/money";
import { seedIfEmpty } from "@/infrastructure/seed/seed";
import { journalOf } from "./support/books";
import { addCustomer, officeChairs } from "./support/samples";
import { createTestApp } from "./support/test-app";

function seededApp(today: string) {
  const app = createTestApp({ today });
  expect(seedIfEmpty(app)).toBe(true);
  return app;
}

it("opens the books six months ago with the owner's capital", () => {
  expect(journalOf(seededApp("2026-01-15")).at(-1)).toBe(
    "2025-07-15 Opening balance: Dr Bank 500000.00 / Cr Owner's Capital 500000.00",
  );
  // There is no 31 February to go back to.
  expect(journalOf(seededApp("2026-08-31")).at(-1)).toMatch(/^2026-02-28 Opening balance/);
});

it("has 8 customers, one of them Sharma Traders", () => {
  const names = listCustomers(seededApp("2026-01-15")).map((customer) => customer.name);

  expect(names).toHaveLength(8);
  expect(names).toContain("Sharma Traders");
});

// The 1st, the end of a short and of a long month, and days in between.
const days = [
  "2026-01-01",
  "2026-01-15",
  "2026-02-28",
  "2026-03-01",
  "2026-08-31",
  "2026-12-25",
  "2028-02-29",
];

describe.each(days)("on %s", (today) => {
  const app = seededApp(today);
  const invoices = listInvoices(app);
  const { expenses } = listExpenses(app);
  const entries = listJournalEntries(app);
  const idsOf = (documents: readonly { readonly id: number }[]) =>
    documents.map((document) => document.id).sort((a, b) => a - b);
  const postedFrom = (type: string) =>
    entries
      .filter((entry) => entry.source.type === type)
      .map((entry) => entry.source.id)
      .sort((a, b) => Number(a) - Number(b));

  it("has about 45 invoices: drafts, paid ones, and sent ones within and past their due date", () => {
    const withStatus = (status: string) => invoices.filter((invoice) => invoice.status === status);
    const sent = withStatus("sent");

    expect(invoices.length).toBeGreaterThanOrEqual(43);
    expect(invoices.length).toBeLessThanOrEqual(47);
    expect(withStatus("draft").length).toBeGreaterThanOrEqual(2);
    expect(withStatus("paid").length).toBeGreaterThanOrEqual(25);
    expect(sent.filter((invoice) => invoice.dueDate < today).length).toBeGreaterThanOrEqual(3);
    expect(sent.filter((invoice) => invoice.dueDate >= today).length).toBeGreaterThanOrEqual(3);
  });

  it("numbers the sent invoices in date order without gaps", () => {
    const numbers = invoices
      .filter((invoice) => invoice.number !== null)
      .reverse()
      .map((invoice) => invoice.number);

    expect(numbers.slice(0, 2)).toEqual(["INV-0001", "INV-0002"]);
    expect(numbers.at(-1)).toBe(`INV-${String(numbers.length).padStart(4, "0")}`);
    expect(numbers).toEqual([...numbers].sort());
  });

  it("has INV-0042, sent and not paid, with half paise that round up, for 11,800.00", () => {
    const invoice = invoices.find(({ number }) => number === "INV-0042");

    expect(invoice?.status).toBe("sent");
    // 7 x 346.15 less 10% at 5%: the discount is 242.305, so 242.31.
    // 2 x 3529.75 at 18%: CGST and SGST are 635.355 each, so 635.36.
    expect(
      invoice?.lines.map(({ amounts }) =>
        [amounts.taxable, amounts.cgst, amounts.sgst, amounts.total].join(" "),
      ),
    ).toEqual([
      "2180.74 54.52 54.52 2289.78",
      "7059.50 635.36 635.36 8330.22",
      "1000.00 90.00 90.00 1180.00",
    ]);
    expect(invoice?.totals.total.toString()).toBe("11800.00");
  });

  it("has invoices at every GST rate, some with a discount, for all 8 customers", () => {
    const lines = invoices.flatMap((invoice) => invoice.lines);

    expect(new Set(lines.map((line) => line.gstRate))).toEqual(new Set(GST_RATES));
    expect(new Set(lines.map((line) => line.discountPercent)).size).toBeGreaterThanOrEqual(3);
    expect(new Set(invoices.map((invoice) => invoice.customer.id)).size).toBe(8);
    const sharma = invoices.filter((invoice) => invoice.customer.name === "Sharma Traders");
    expect(sharma.length).toBeGreaterThanOrEqual(5);
  });

  it("has about 60 expenses in every category, several of them this month", () => {
    const thisMonth = expenses.filter((expense) => expense.date.startsWith(today.slice(0, 7)));

    expect(expenses.length).toBeGreaterThanOrEqual(57);
    expect(expenses.length).toBeLessThanOrEqual(63);
    expect(new Set(expenses.map((expense) => expense.category))).toEqual(
      new Set(EXPENSE_CATEGORIES),
    );
    expect(thisMonth.length).toBeGreaterThanOrEqual(3);
  });

  it("posts every document exactly once, in entries that balance", () => {
    const paid = invoices.filter((invoice) => invoice.status === "paid");
    const numbered = invoices.filter((invoice) => invoice.number !== null);

    expect(postedFrom("opening")).toHaveLength(1);
    expect(postedFrom("invoice")).toEqual(idsOf(numbered));
    expect(postedFrom("payment")).toEqual(idsOf(paid));
    expect(postedFrom("expense")).toEqual(idsOf(expenses));
    for (const { lines } of entries) {
      const debits = Money.sum(lines.map((line) => line.debit)).toString();
      expect(Money.sum(lines.map((line) => line.credit)).toString()).toBe(debits);
    }
    const { totalDebits, totalCredits } = getAccountBalances(app, today);
    expect(totalDebits.toString()).toBe(totalCredits.toString());
  });

  it("covers the last six months and nothing after today", () => {
    const opening = entries.find((entry) => entry.source.type === "opening")?.date ?? "";
    const dates = [...entries, ...expenses].map(({ date }) => date);
    dates.push(...invoices.map((invoice) => invoice.issueDate));

    expect(dates.every((date) => date >= opening && date <= today)).toBe(true);
    const months = new Set(entries.map((entry) => entry.date.slice(0, 7)));
    expect(months.size).toBeGreaterThanOrEqual(6);
  });

  it("never lets the bank account run dry", () => {
    let bank = Money.zero;
    for (const { date, lines } of [...entries].reverse()) {
      for (const line of lines.filter(({ accountName }) => accountName === "Bank")) {
        bank = bank.add(line.debit).subtract(line.credit);
      }
      expect(bank.subtract(Money.of("50000")).isNegative(), `Bank on ${date}: ${bank}`).toBe(false);
    }
  });

  it("gives the dashboard something to show", () => {
    const { receivables, cash, incomeThisMonth } = getDashboard(app);

    for (const amount of [receivables, cash, incomeThisMonth]) {
      expect(amount.subtract(Money.of("10000")).isNegative()).toBe(false);
    }
  });
});

it("is the same every time for the same day", () => {
  const booksOn = (today: string) => {
    const app = seededApp(today);
    return [listCustomers(app), listInvoices(app), listExpenses(app).expenses, journalOf(app)];
  };

  expect(booksOn("2026-01-15")).toEqual(booksOn("2026-01-15"));
});

describe("on books that aren't empty", () => {
  it("adds nothing when it has already run", () => {
    const app = seededApp("2026-01-15");
    const before = listJournalEntries(app).length;

    expect(seedIfEmpty(app)).toBe(false);

    expect(listJournalEntries(app)).toHaveLength(before);
    expect(listCustomers(app)).toHaveLength(8);
  });

  it("adds nothing next to a customer that someone typed in", () => {
    const app = createTestApp();
    const customer = addCustomer(app);

    expect(seedIfEmpty(app)).toBe(false);

    expect(listCustomers(app)).toMatchObject([customer]);
    expect(listJournalEntries(app)).toEqual([]);
  });

  it("adds nothing next to an expense that someone typed in", () => {
    const app = createTestApp();
    recordExpense(app, officeChairs);

    expect(seedIfEmpty(app)).toBe(false);

    expect(listCustomers(app)).toEqual([]);
    expect(listJournalEntries(app)).toHaveLength(1);
  });
});
