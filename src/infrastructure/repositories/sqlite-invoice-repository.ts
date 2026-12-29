import { and, asc, count, desc, eq, getTableColumns, inArray } from "drizzle-orm";
import type { InvoiceRepository } from "@/application/ports/invoice-repository";
import type { DraftInvoice, Invoice, InvoiceLine } from "@/domain/invoice";
import type { DatabaseSession } from "@/infrastructure/db/database";
import { invoiceLines, invoices } from "@/infrastructure/db/schema";

type InvoiceRow = typeof invoices.$inferSelect;

/** The tables' CHECKs keep these columns and the status in step, so a row that isn't is damaged. */
function toInvoice(row: InvoiceRow, lines: readonly InvoiceLine[]): Invoice {
  const { id, customerId, issueDate, dueDate, status, number, paidOn } = row;
  const draft = { id, customerId, issueDate, dueDate, lines };
  if (status === "draft") return { ...draft, status, number: null, billTo: null, paidOn: null };

  const { billToName: name, billToEmail: email, billToPhone: phone, billToAddress: address } = row;
  if (number !== null && name !== null && email !== null && phone !== null && address !== null) {
    const billTo = { name, email, phone, address, gstin: row.billToGstin };
    if (status === "sent") return { ...draft, status, number, billTo, paidOn: null };
    if (paidOn !== null) return { ...draft, status, number, billTo, paidOn };
  }
  throw new Error(`Invoice ${id} is ${status}, but part of it is missing from the database.`);
}

export function createSqliteInvoiceRepository(db: DatabaseSession): InvoiceRepository {
  function insertLines(invoiceId: number, lines: readonly InvoiceLine[]): void {
    if (lines.length === 0) return;
    const rows = lines.map((line, index) => ({ ...line, invoiceId, position: index + 1 }));
    db.insert(invoiceLines).values(rows).run();
  }

  /** Puts the lines on the invoices they belong to. */
  function withLines(rows: InvoiceRow[]): Invoice[] {
    const { invoiceId, position, ...lineColumns } = getTableColumns(invoiceLines);
    const ids = rows.map((row) => row.id);
    const lines = db
      .select({ invoiceId, line: lineColumns })
      .from(invoiceLines)
      .where(inArray(invoiceId, ids))
      .orderBy(asc(invoiceId), asc(position))
      .all();
    const linesOf = Map.groupBy(lines, (row) => row.invoiceId);
    return rows.map((row) =>
      toInvoice(
        row,
        (linesOf.get(row.id) ?? []).map(({ line }) => line),
      ),
    );
  }

  return {
    add({ lines, ...draft }): DraftInvoice {
      const row = db
        .insert(invoices)
        .values({ ...draft, status: "draft" })
        .returning()
        .get();
      insertLines(row.id, lines);
      return {
        ...draft,
        id: row.id,
        lines,
        status: "draft",
        number: null,
        billTo: null,
        paidOn: null,
      };
    },
    save({ id, lines, billTo, ...invoice }) {
      const billToColumns = {
        billToName: billTo?.name ?? null,
        billToEmail: billTo?.email ?? null,
        billToPhone: billTo?.phone ?? null,
        billToAddress: billTo?.address ?? null,
        billToGstin: billTo?.gstin ?? null,
      };
      db.update(invoices)
        .set({ ...invoice, ...billToColumns })
        .where(eq(invoices.id, id))
        .run();
      db.delete(invoiceLines).where(eq(invoiceLines.invoiceId, id)).run();
      insertLines(id, lines);
    },
    delete(id) {
      db.delete(invoices).where(eq(invoices.id, id)).run();
    },
    find: (id) => withLines(db.select().from(invoices).where(eq(invoices.id, id)).all())[0],
    list: ({ status, customerId }) =>
      withLines(
        db
          .select()
          .from(invoices)
          .where(
            and(
              status === undefined ? undefined : eq(invoices.status, status),
              customerId === undefined ? undefined : eq(invoices.customerId, customerId),
            ),
          )
          .orderBy(desc(invoices.issueDate), desc(invoices.id))
          .all(),
      ),
    countNumbered: () =>
      db
        .select({ numbered: count(invoices.number) })
        .from(invoices)
        .get()?.numbered ?? 0,
  };
}
