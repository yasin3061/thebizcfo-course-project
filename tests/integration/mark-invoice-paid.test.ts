import { expect, it } from "vitest";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { deleteDraftInvoice } from "@/application/use-cases/delete-draft-invoice";
import { getInvoice } from "@/application/use-cases/get-invoice";
import { markInvoicePaid } from "@/application/use-cases/mark-invoice-paid";
import { sendInvoice } from "@/application/use-cases/send-invoice";
import { updateDraftInvoice } from "@/application/use-cases/update-draft-invoice";
import { NotFoundError } from "@/domain/errors";
import { balancesOf, booksOf, journalOf } from "./support/books";
import { problemsOf } from "./support/problems-of";
import { addCustomer, discountedTiles, draftFor } from "./support/samples";
import { createTestApp } from "./support/test-app";

/** An app on 15 January 2026 with one invoice for ₹106.19, sent on 10 January. */
function appWithSentInvoice() {
  const app = createTestApp({ today: "2026-01-15" });
  const customer = addCustomer(app);
  const { id } = createDraftInvoice(app, draftFor(customer, { lines: [discountedTiles] }));
  sendInvoice(app, id);
  return { app, customer, id };
}

it("marks a sent invoice paid: the money moves from what is owed to the bank", () => {
  const { app, id } = appWithSentInvoice();

  markInvoicePaid(app, id, "2026-01-14");

  expect(getInvoice(app, id)).toMatchObject({
    status: "paid",
    number: "INV-0001",
    paidOn: "2026-01-14",
  });
  expect(journalOf(app)).toEqual([
    "2026-01-14 Payment for INV-0001 from Sharma Traders: " +
      "Dr Bank 106.19 / Cr Accounts Receivable 106.19",
    "2026-01-10 Invoice INV-0001 to Sharma Traders: Dr Accounts Receivable 106.19 / " +
      "Cr Sales 89.99 / Cr Output CGST 8.10 / Cr Output SGST 8.10",
  ]);
  expect(balancesOf(app)).toEqual([
    "Bank 106.19",
    "Output CGST 8.10",
    "Output SGST 8.10",
    "Sales 89.99",
  ]);
  expect(booksOf(app)).toEqual({ debits: "106.19", credits: "106.19" });
});

it.each([
  ["", "Enter the date the money came in."],
  ["2026-02-30", "Enter the date the money came in."],
  ["2026-01-09", "Enter a date on or after the issue date."],
  ["2026-01-16", "Enter today's date or an earlier one."],
])("refuses %j as the paid date", (paidOn, message) => {
  const { app, id } = appWithSentInvoice();

  expect(problemsOf(() => markInvoicePaid(app, id, paidOn))).toEqual({ paidOn: message });

  expect(getInvoice(app, id).status).toBe("sent");
  expect(journalOf(app)).toHaveLength(1);
});

it("refuses to mark a draft paid, or an invoice that is already paid", () => {
  const { app, customer, id } = appWithSentInvoice();
  const draft = createDraftInvoice(app, draftFor(customer));
  markInvoicePaid(app, id, "2026-01-14");

  expect(problemsOf(() => markInvoicePaid(app, draft.id, "2026-01-14"))).toEqual({
    status: "Send this invoice before marking it paid.",
  });
  expect(problemsOf(() => markInvoicePaid(app, id, "2026-01-15"))).toEqual({
    status: "This invoice is already paid.",
  });
  expect(getInvoice(app, id).paidOn).toBe("2026-01-14");
  expect(journalOf(app)).toHaveLength(2);
});

it("keeps a paid invoice locked", () => {
  const { app, customer, id } = appWithSentInvoice();
  markInvoicePaid(app, id, "2026-01-14");
  const locked = { status: "This invoice has been sent, so it can't be changed." };

  expect(problemsOf(() => updateDraftInvoice(app, id, draftFor(customer)))).toEqual(locked);
  expect(problemsOf(() => deleteDraftInvoice(app, id))).toEqual(locked);
  expect(problemsOf(() => sendInvoice(app, id))).toEqual(locked);
  expect(getInvoice(app, id).status).toBe("paid");
});

it("says so when the invoice doesn't exist", () => {
  expect(() => markInvoicePaid(createTestApp(), 99, "2026-01-14")).toThrow(NotFoundError);
});
