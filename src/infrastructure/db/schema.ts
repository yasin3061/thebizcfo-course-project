// How the code sees the tables. The tables themselves are made by the files in `migrations/`.
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { AccountType } from "@/domain/account";
import type { ExpenseCategory } from "@/domain/expense";
import type { GstRate } from "@/domain/gst";
import type { InvoiceStatus } from "@/domain/invoice";
import type { JournalSource } from "@/domain/journal-entry";

export const customers = sqliteTable("customers", {
  id: integer().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  email: text().notNull(),
  phone: text().notNull(),
  address: text().notNull(),
  gstin: text(),
});

export const accounts = sqliteTable("accounts", {
  code: text().primaryKey(),
  name: text().notNull(),
  type: text().$type<AccountType>().notNull(),
});

export const invoices = sqliteTable("invoices", {
  id: integer().primaryKey({ autoIncrement: true }),
  number: text(),
  customerId: integer("customer_id").notNull(),
  issueDate: text("issue_date").notNull(),
  dueDate: text("due_date").notNull(),
  status: text().$type<InvoiceStatus>().notNull(),
  paidOn: text("paid_on"),
  billToName: text("bill_to_name"),
  billToEmail: text("bill_to_email"),
  billToPhone: text("bill_to_phone"),
  billToAddress: text("bill_to_address"),
  billToGstin: text("bill_to_gstin"),
});

export const invoiceLines = sqliteTable("invoice_lines", {
  invoiceId: integer("invoice_id").notNull(),
  position: integer().notNull(),
  description: text().notNull(),
  quantity: text().notNull(),
  unitPrice: text("unit_price").notNull(),
  discountPercent: text("discount_percent").notNull(),
  gstRate: text("gst_rate").$type<GstRate>().notNull(),
});

export const expenses = sqliteTable("expenses", {
  id: integer().primaryKey({ autoIncrement: true }),
  date: text().notNull(),
  vendor: text().notNull(),
  category: text().$type<ExpenseCategory>().notNull(),
  description: text().notNull(),
  amount: text().notNull(),
  gstRate: text("gst_rate").$type<GstRate>().notNull(),
});

export const journalEntries = sqliteTable("journal_entries", {
  id: integer().primaryKey({ autoIncrement: true }),
  date: text().notNull(),
  description: text().notNull(),
  sourceType: text("source_type").$type<JournalSource["type"]>().notNull(),
  sourceId: integer("source_id"),
});

export const journalLines = sqliteTable("journal_lines", {
  entryId: integer("entry_id").notNull(),
  position: integer().notNull(),
  accountCode: text("account_code").notNull(),
  debit: text().notNull(),
  credit: text().notNull(),
});
