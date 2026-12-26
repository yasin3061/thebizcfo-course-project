import { expect, it } from "vitest";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { getCustomer } from "@/application/use-cases/get-customer";
import { listCustomers } from "@/application/use-cases/list-customers";
import { listInvoices } from "@/application/use-cases/list-invoices";
import { listJournalEntries } from "@/application/use-cases/list-journal-entries";
import { markInvoicePaid } from "@/application/use-cases/mark-invoice-paid";
import { sendInvoice } from "@/application/use-cases/send-invoice";
import { booksOf } from "./support/books";
import { addCustomer, designWork, discountedTiles, draftFor } from "./support/samples";
import { createTestApp } from "./support/test-app";

/**
 * Sharma Traders: a draft, a sent invoice for ₹11,800.00, another for ₹106.19 and a paid one.
 * Verma Stores: a sent invoice for ₹106.19.
 */
function appWithInvoices() {
  const app = createTestApp({ today: "2026-01-15" });
  const sharma = addCustomer(app);
  const verma = addCustomer(app, "Verma Stores");
  const add = (customer: typeof sharma, issueDate: string, lines = [designWork]) =>
    createDraftInvoice(app, draftFor(customer, { issueDate, lines })).id;

  const paid = add(sharma, "2026-01-02");
  sendInvoice(app, paid);
  markInvoicePaid(app, paid, "2026-01-05");
  sendInvoice(app, add(sharma, "2026-01-12"));
  sendInvoice(app, add(sharma, "2026-01-08", [discountedTiles]));
  sendInvoice(app, add(verma, "2026-01-08", [discountedTiles]));
  add(sharma, "2026-01-10");
  return { app, sharma, verma };
}

const summary = (invoices: ReturnType<typeof listInvoices>) =>
  invoices.map(({ number, status, customer, issueDate, totals }) =>
    [issueDate, number ?? "Draft", status, customer.name, totals.total].join(" | "),
  );

it("lists every invoice with its customer and total, newest first", () => {
  const { app } = appWithInvoices();

  expect(summary(listInvoices(app))).toEqual([
    "2026-01-12 | INV-0002 | sent | Sharma Traders | 11800.00",
    "2026-01-10 | Draft | draft | Sharma Traders | 11800.00",
    "2026-01-08 | INV-0004 | sent | Verma Stores | 106.19",
    "2026-01-08 | INV-0003 | sent | Sharma Traders | 106.19",
    "2026-01-02 | INV-0001 | paid | Sharma Traders | 11800.00",
  ]);
});

it("filters the list by status", () => {
  const { app } = appWithInvoices();
  const numbers = (status: "draft" | "sent" | "paid") =>
    listInvoices(app, { status }).map((invoice) => invoice.number);

  expect(numbers("draft")).toEqual([null]);
  expect(numbers("sent")).toEqual(["INV-0002", "INV-0004", "INV-0003"]);
  expect(numbers("paid")).toEqual(["INV-0001"]);
});

it("lists one customer's invoices", () => {
  const { app, verma } = appWithInvoices();

  const { invoices } = getCustomer(app, verma.id);

  expect(invoices.map((invoice) => invoice.number)).toEqual(["INV-0004"]);
});

it("counts only sent, unpaid invoices as outstanding", () => {
  const { app, sharma, verma } = appWithInvoices();

  expect(
    listCustomers(app).map(({ name, outstanding }) => `${name} ${outstanding.format()}`),
  ).toEqual(["Sharma Traders ₹11,906.19", "Verma Stores ₹106.19"]);
  expect(getCustomer(app, sharma.id).outstanding.format()).toBe("₹11,906.19");
  expect(getCustomer(app, verma.id).outstanding.format()).toBe("₹106.19");
});

it("keeps the books balanced through all of it", () => {
  const { app } = appWithInvoices();

  // Bank 11,800.00 + receivable 12,012.38 = Sales 20,179.98 + CGST 1,816.20 + SGST 1,816.20.
  expect(booksOf(app)).toEqual({ debits: "23812.38", credits: "23812.38" });
});

it("links each journal entry to the document it came from", () => {
  const app = createTestApp();
  const { id } = createDraftInvoice(app, draftFor(addCustomer(app)));
  sendInvoice(app, id);
  markInvoicePaid(app, id, "2026-01-15");

  expect(listJournalEntries(app).map((entry) => entry.source)).toEqual([
    { type: "payment", id },
    { type: "invoice", id },
  ]);
});
