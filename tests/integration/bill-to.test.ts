import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { getInvoice } from "@/application/use-cases/get-invoice";
import { listInvoices } from "@/application/use-cases/list-invoices";
import { markInvoicePaid } from "@/application/use-cases/mark-invoice-paid";
import { updateCustomer } from "@/application/use-cases/update-customer";
import { createFixedClock } from "@/infrastructure/clock";
import { openDatabase } from "@/infrastructure/db/database";
import { runMigrations } from "@/infrastructure/db/migrate";
import { createSqliteTransactionRunner } from "@/infrastructure/db/sqlite-transaction-runner";
import { journalOf } from "./support/books";
import { addCustomer, addSentInvoice, draftFor } from "./support/samples";
import { createTestApp } from "./support/test-app";

const before = {
  name: "Sharma Traders",
  email: "accounts@example.com",
  phone: "98200 11111",
  address: "12 Market Road, Pune 411001",
  gstin: null,
};
const after = {
  name: "Sharma & Sons",
  email: "office@example.com",
  phone: "98200 22222",
  address: "2 New Road, Pune 411002",
  gstin: "27ABCDE1234F1Z5",
};

it("keeps a sent invoice as it was when its customer is edited, while a draft follows", () => {
  const app = createTestApp();
  const customer = addCustomer(app);
  const sent = addSentInvoice(app, customer);
  const draft = createDraftInvoice(app, draftFor(customer)).id;

  updateCustomer(app, customer.id, after);

  expect(getInvoice(app, sent).billTo).toEqual(before);
  expect(getInvoice(app, draft).billTo).toEqual(after);
  expect(listInvoices(app, { status: "sent" })[0]?.billTo).toEqual(before);

  markInvoicePaid(app, sent, "2026-01-14");

  expect(getInvoice(app, sent).billTo).toEqual(before);
  expect(journalOf(app)[0]).toContain("Payment for INV-0001 from Sharma Traders:");
});

it("gives invoices sent before this was kept their customer's details, and loses nothing", () => {
  const db = openDatabase(":memory:");
  const client = db.$client;
  client.exec("CREATE TABLE schema_migrations (name TEXT PRIMARY KEY) STRICT");
  const folder = path.join(process.cwd(), "migrations");
  for (const name of readdirSync(folder).filter((file) => file < "0006")) {
    client.exec(readFileSync(path.join(folder, name), "utf8"));
    client.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(name);
  }
  client.exec(`
    INSERT INTO customers (name, email, phone, address, gstin) VALUES
      ('Sharma Traders', 'accounts@example.com', '98200 11111', '12 Market Road, Pune 411001', NULL),
      ('Sharma & Sons', 'office@example.com', '98200 22222', '2 New Road, Pune 411002',
        '27ABCDE1234F1Z5');
    INSERT INTO invoices (number, customer_id, issue_date, due_date, status, paid_on) VALUES
      (NULL, 1, '2026-01-10', '2026-02-09', 'draft', NULL),
      ('INV-0001', 1, '2026-01-10', '2026-02-09', 'sent', NULL),
      ('INV-0002', 2, '2026-01-10', '2026-02-09', 'paid', '2026-01-12');
    INSERT INTO invoice_lines SELECT id, 1, 'Design work', '1', '100', '0', '18' FROM invoices;
  `);

  runMigrations(db);

  const app = {
    transactions: createSqliteTransactionRunner(db),
    clock: createFixedClock("2026-01-15"),
  };
  updateCustomer(app, 1, { ...before, name: "Renamed" });
  expect([1, 2, 3].map((id) => getInvoice(app, id))).toMatchObject([
    { status: "draft", billTo: { name: "Renamed" }, lines: [{ description: "Design work" }] },
    { status: "sent", billTo: before, lines: [{ description: "Design work" }] },
    { status: "paid", billTo: after, lines: [{ description: "Design work" }] },
  ]);
});

it("can't store a sent invoice without the details it was sent with", () => {
  const db = openDatabase(":memory:");
  runMigrations(db);
  db.$client.exec("INSERT INTO customers VALUES (1, 'Sharma', 'a@example.com', '1', 'Pune', NULL)");

  expect(() =>
    db.$client.exec(
      `INSERT INTO invoices (number, customer_id, issue_date, due_date, status)
       VALUES ('INV-0001', 1, '2026-01-10', '2026-02-09', 'sent')`,
    ),
  ).toThrow("CHECK constraint failed");
});
