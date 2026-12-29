import { expect, it } from "vitest";
import type { Customer } from "./customer";
import type { DraftInvoice } from "./invoice";
import { pay, send } from "./invoice-transitions";

const details = {
  name: "Sharma Traders",
  email: "accounts@example.com",
  phone: "98200 11111",
  address: "12 Market Road, Pune 411001",
  gstin: "27ABCDE1234F1Z5",
};
const customer: Customer = { id: 7, ...details };
const draft: DraftInvoice = {
  id: 3,
  customerId: 7,
  issueDate: "2026-01-10",
  dueDate: "2026-02-09",
  lines: [
    {
      description: "Design work",
      quantity: "1",
      unitPrice: "10000",
      discountPercent: "0",
      gstRate: "18",
    },
  ],
  status: "draft",
  number: null,
  billTo: null,
  paidOn: null,
};
const today = "2026-01-15";

it("sends a draft: it gets the next number and keeps the customer's details", () => {
  const { invoice, entry } = send(draft, { customer, numbered: 41, today });

  expect(invoice).toEqual({ ...draft, status: "sent", number: "INV-0042", billTo: details });
  expect(entry).toMatchObject({
    date: "2026-01-10",
    description: "Invoice INV-0042 to Sharma Traders",
    source: { type: "invoice", id: 3 },
  });
});

it("marks it paid, changing nothing else", () => {
  const sent = send(draft, { customer, numbered: 0, today }).invoice;

  const { invoice, entry } = pay(sent, "2026-01-14", today);

  expect(invoice).toEqual({ ...sent, status: "paid", paidOn: "2026-01-14" });
  expect(entry).toMatchObject({
    date: "2026-01-14",
    description: "Payment for INV-0001 from Sharma Traders",
    source: { type: "payment", id: 3 },
  });
});
