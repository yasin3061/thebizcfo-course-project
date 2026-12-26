import { expect, it } from "vitest";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { deleteDraftInvoice } from "@/application/use-cases/delete-draft-invoice";
import { getInvoice } from "@/application/use-cases/get-invoice";
import { sendInvoice } from "@/application/use-cases/send-invoice";
import { updateDraftInvoice } from "@/application/use-cases/update-draft-invoice";
import { NotFoundError } from "@/domain/errors";
import { balancesOf, booksOf, journalOf } from "./support/books";
import { withBrokenJournal } from "./support/broken-journal";
import { problemsOf } from "./support/problems-of";
import { addCustomer, designWork, discountedTiles, draftFor } from "./support/samples";
import { createTestApp } from "./support/test-app";

const locked = { status: "This invoice has been sent, so it can't be changed." };

it("sends a draft: it gets a number and posts what the customer owes to the books", () => {
  const app = createTestApp();
  const lines = [designWork, discountedTiles];
  const { id } = createDraftInvoice(app, draftFor(addCustomer(app), { lines }));
  expect(journalOf(app)).toEqual([]);

  sendInvoice(app, id);

  expect(getInvoice(app, id)).toMatchObject({ status: "sent", number: "INV-0001", paidOn: null });
  expect(journalOf(app)).toEqual([
    "2026-01-10 Invoice INV-0001 to Sharma Traders: " +
      "Dr Accounts Receivable 11906.19 / Cr Sales 10089.99 / " +
      "Cr Output CGST 908.10 / Cr Output SGST 908.10",
  ]);
  expect(balancesOf(app)).toEqual([
    "Accounts Receivable 11906.19",
    "Output CGST 908.10",
    "Output SGST 908.10",
    "Sales 10089.99",
  ]);
  expect(booksOf(app)).toEqual({ debits: "11906.19", credits: "11906.19" });
});

it("posts no tax lines for a sale without GST", () => {
  const app = createTestApp();
  const lines = [{ ...designWork, gstRate: "0" }];
  const { id } = createDraftInvoice(app, draftFor(addCustomer(app), { lines }));

  sendInvoice(app, id);

  expect(journalOf(app)).toEqual([
    "2026-01-10 Invoice INV-0001 to Sharma Traders: " +
      "Dr Accounts Receivable 10000.00 / Cr Sales 10000.00",
  ]);
});

it("numbers invoices without gaps in the order they are sent", () => {
  const app = createTestApp();
  const customer = addCustomer(app);
  const [first, deleted, empty, last] = [
    createDraftInvoice(app, draftFor(customer)).id,
    createDraftInvoice(app, draftFor(customer)).id,
    createDraftInvoice(app, draftFor(customer, { lines: [] })).id,
    createDraftInvoice(app, draftFor(customer)).id,
  ];

  sendInvoice(app, last);
  deleteDraftInvoice(app, deleted);
  problemsOf(() => sendInvoice(app, empty));
  problemsOf(() => sendInvoice(app, last));
  sendInvoice(app, first);

  expect(getInvoice(app, last).number).toBe("INV-0001");
  expect(getInvoice(app, first).number).toBe("INV-0002");
  expect(getInvoice(app, empty)).toMatchObject({ status: "draft", number: null });
});

it("refuses to send an invoice with no lines, or one that comes to nothing", () => {
  const app = createTestApp();
  const customer = addCustomer(app);
  const free = [{ ...designWork, discountPercent: "100" }];
  const empty = createDraftInvoice(app, draftFor(customer, { lines: [] }));
  const nothing = createDraftInvoice(app, draftFor(customer, { lines: free }));

  expect(problemsOf(() => sendInvoice(app, empty.id))).toEqual({
    lines: "Add at least one line before sending this invoice.",
  });
  expect(problemsOf(() => sendInvoice(app, nothing.id))).toEqual({
    lines: "An invoice must come to more than ₹0.00 before it can be sent.",
  });
  expect(journalOf(app)).toEqual([]);
});

it("refuses to send an invoice dated after today, though a draft may be", () => {
  const app = createTestApp({ today: "2026-01-15" });
  const customer = addCustomer(app);
  const today = createDraftInvoice(app, draftFor(customer, { issueDate: "2026-01-15" }));
  const tomorrow = createDraftInvoice(app, draftFor(customer, { issueDate: "2026-01-16" }));

  sendInvoice(app, today.id);
  expect(problemsOf(() => sendInvoice(app, tomorrow.id))).toEqual({
    issueDate:
      "Change the issue date to today's date or an earlier one before sending this invoice.",
  });

  expect(getInvoice(app, tomorrow.id)).toMatchObject({ status: "draft", number: null });
  expect(journalOf(app)).toHaveLength(1);
});

it("locks a sent invoice: it can't be edited, deleted or sent again", () => {
  const app = createTestApp();
  const customer = addCustomer(app);
  const { id } = createDraftInvoice(app, draftFor(customer));
  sendInvoice(app, id);
  const sent = getInvoice(app, id);
  const journal = journalOf(app);

  const edit = draftFor(customer, { lines: [discountedTiles] });
  expect(problemsOf(() => updateDraftInvoice(app, id, edit))).toEqual(locked);
  expect(problemsOf(() => deleteDraftInvoice(app, id))).toEqual(locked);
  expect(problemsOf(() => sendInvoice(app, id))).toEqual(locked);

  expect(getInvoice(app, id)).toEqual(sent);
  expect(journalOf(app)).toEqual(journal);
});

it("sends nothing when the journal entry can't be saved", () => {
  const app = createTestApp();
  const { id } = createDraftInvoice(app, draftFor(addCustomer(app)));

  expect(() => sendInvoice(withBrokenJournal(app), id)).toThrow("disk full");

  expect(getInvoice(app, id)).toMatchObject({ status: "draft", number: null });
  sendInvoice(app, id);
  expect(getInvoice(app, id).number).toBe("INV-0001");
  expect(journalOf(app)).toHaveLength(1);
});

it("says so when the invoice doesn't exist", () => {
  expect(() => sendInvoice(createTestApp(), 99)).toThrow(NotFoundError);
});
