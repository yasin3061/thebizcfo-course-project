import { and, asc, count, desc, eq, getTableColumns, inArray } from "drizzle-orm";
import type { InvoiceRepository } from "@/application/ports/invoice-repository";
import type { Invoice, InvoiceLine } from "@/domain/invoice";
import type { DatabaseSession } from "@/infrastructure/db/database";
import { invoiceLines, invoices } from "@/infrastructure/db/schema";

type InvoiceRow = typeof invoices.$inferSelect;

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
    return rows.map((row) => ({
      ...row,
      lines: (linesOf.get(row.id) ?? []).map(({ line }) => line),
    }));
  }

  return {
    add({ lines, ...draft }) {
      const row = db
        .insert(invoices)
        .values({ ...draft, status: "draft" })
        .returning()
        .get();
      insertLines(row.id, lines);
      return { ...row, lines };
    },
    save({ id, lines, ...invoice }) {
      db.update(invoices).set(invoice).where(eq(invoices.id, id)).run();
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
