import { expect, it } from "vitest";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { deleteDraftInvoice } from "@/application/use-cases/delete-draft-invoice";
import { getInvoice } from "@/application/use-cases/get-invoice";
import { updateDraftInvoice } from "@/application/use-cases/update-draft-invoice";
import { NotFoundError } from "@/domain/errors";
import { problemsOf } from "./support/problems-of";
import { addCustomer, designWork, discountedTiles, draftFor } from "./support/samples";
import { createTestApp } from "./support/test-app";

it("drafts an invoice, with the amounts on each line and in total", () => {
  const app = createTestApp();
  const customer = addCustomer(app);

  const { id } = createDraftInvoice(
    app,
    draftFor(customer, { lines: [designWork, discountedTiles] }),
  );

  const invoice = getInvoice(app, id);
  expect(invoice).toMatchObject({
    status: "draft",
    number: null,
    paidOn: null,
    issueDate: "2026-01-10",
    customer: { name: "Sharma Traders" },
  });
  expect(
    invoice.lines.map(({ description, amounts: { taxable, cgst, sgst, total } }) =>
      [description, taxable, cgst, sgst, total].join(" | "),
    ),
  ).toEqual([
    "Design work | 10000.00 | 900.00 | 900.00 | 11800.00",
    "Tiles | 89.99 | 8.10 | 8.10 | 106.19",
  ]);
  expect(invoice.totals.subtotal.format()).toBe("₹10,089.99");
  expect(invoice.totals.cgst.format()).toBe("₹908.10");
  expect(invoice.totals.sgst.format()).toBe("₹908.10");
  expect(invoice.totals.total.format()).toBe("₹11,906.19");
});

it("is due 30 days after the issue date unless the owner says otherwise", () => {
  const app = createTestApp();
  const customer = addCustomer(app);

  const usual = createDraftInvoice(app, draftFor(customer, { issueDate: "2026-01-15" }));
  const sooner = createDraftInvoice(app, draftFor(customer, { dueDate: "2026-01-20" }));

  expect(getInvoice(app, usual.id).dueDate).toBe("2026-02-14");
  expect(getInvoice(app, sooner.id).dueDate).toBe("2026-01-20");
});

it("lets a draft be saved before it has any lines", () => {
  const app = createTestApp();

  const { id } = createDraftInvoice(app, draftFor(addCustomer(app), { lines: [] }));

  expect(getInvoice(app, id).totals.total.format()).toBe("₹0.00");
});

it("edits a draft, replacing its lines, and leaves other drafts alone", () => {
  const app = createTestApp();
  const customer = addCustomer(app);
  const verma = addCustomer(app, "Verma Stores");
  const other = createDraftInvoice(app, draftFor(customer));
  const { id } = createDraftInvoice(app, draftFor(customer, { lines: [designWork, designWork] }));

  updateDraftInvoice(app, id, draftFor(verma, { dueDate: "2026-03-01", lines: [discountedTiles] }));

  const edited = getInvoice(app, id);
  expect(edited.customer.name).toBe("Verma Stores");
  expect(edited.dueDate).toBe("2026-03-01");
  expect(edited.lines.map((line) => line.description)).toEqual(["Tiles"]);
  expect(getInvoice(app, other.id).lines).toHaveLength(1);
  expect(getInvoice(app, other.id).customer.name).toBe("Sharma Traders");
});

it("deletes a draft", () => {
  const app = createTestApp();
  const { id } = createDraftInvoice(app, draftFor(addCustomer(app)));

  deleteDraftInvoice(app, id);

  expect(() => getInvoice(app, id)).toThrow(NotFoundError);
});

it("names everything wrong with an invoice at once", () => {
  const app = createTestApp();

  expect(
    problemsOf(() =>
      createDraftInvoice(app, {
        customerId: 99,
        issueDate: "2026-02-30",
        dueDate: "",
        lines: [
          designWork,
          { description: " ", quantity: "", unitPrice: "", discountPercent: "101", gstRate: "7" },
        ],
      }),
    ),
  ).toEqual({
    customerId: "Choose a customer.",
    issueDate: "Enter the issue date.",
    "lines.1.description": "Enter a description.",
    "lines.1.quantity": "Enter a quantity above 0, like 2 or 1.5.",
    "lines.1.unitPrice": "Enter a price like 1500 or 1500.50, without commas.",
    "lines.1.discountPercent": "Enter a discount from 0 to 100.",
    "lines.1.gstRate": "Choose a GST rate: 0, 5, 12, 18 or 28.",
  });
});

it("refuses a customer who doesn't exist", () => {
  const app = createTestApp();

  expect(
    problemsOf(() => createDraftInvoice(app, draftFor({ ...addCustomer(app), id: 99 }))),
  ).toEqual({ customerId: "Choose a customer." });
});

it.each(["0", "0.000", "-1", "two", "1.2345", "1,000"])("refuses a quantity of %s", (quantity) => {
  const app = createTestApp();
  const customer = addCustomer(app);
  const good = createDraftInvoice(app, draftFor(customer));
  const bad = draftFor(customer, { lines: [{ ...designWork, quantity }] });
  const problems = { "lines.0.quantity": "Enter a quantity above 0, like 2 or 1.5." };

  expect(problemsOf(() => createDraftInvoice(app, bad))).toEqual(problems);
  expect(problemsOf(() => updateDraftInvoice(app, good.id, bad))).toEqual(problems);
  expect(getInvoice(app, good.id).lines[0]?.quantity).toBe("1");
});

it("refuses a due date before the issue date", () => {
  const app = createTestApp();
  const draft = draftFor(addCustomer(app), { dueDate: "2026-01-09" });

  expect(problemsOf(() => createDraftInvoice(app, draft))).toEqual({
    dueDate: "Enter a due date on or after the issue date.",
  });
});

it("takes an empty discount as none", () => {
  const app = createTestApp();
  const lines = [{ ...designWork, discountPercent: "" }];

  const { id } = createDraftInvoice(app, draftFor(addCustomer(app), { lines }));

  expect(getInvoice(app, id).lines[0]?.discountPercent).toBe("0");
});

it("says so when an invoice doesn't exist", () => {
  const app = createTestApp();
  const draft = draftFor(addCustomer(app));

  expect(() => getInvoice(app, 99)).toThrow(NotFoundError);
  expect(() => updateDraftInvoice(app, 99, draft)).toThrow(NotFoundError);
  expect(() => deleteDraftInvoice(app, 99)).toThrow(NotFoundError);
});
