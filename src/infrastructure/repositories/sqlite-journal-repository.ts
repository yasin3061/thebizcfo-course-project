import { and, asc, desc, eq, getTableColumns, gte, lte } from "drizzle-orm";
import type { JournalRepository } from "@/application/ports/journal-repository";
import type { JournalSource } from "@/domain/journal-entry";
import { Money } from "@/domain/money";
import type { DatabaseSession } from "@/infrastructure/db/database";
import { journalEntries, journalLines } from "@/infrastructure/db/schema";

export function createSqliteJournalRepository(db: DatabaseSession): JournalRepository {
  return {
    add({ date, description, source, lines }) {
      const { id: entryId } = db
        .insert(journalEntries)
        .values({ date, description, sourceType: source.type, sourceId: source.id })
        .returning({ id: journalEntries.id })
        .get();
      const rows = lines.map(({ accountCode, debit, credit }, index) => ({
        entryId,
        position: index + 1,
        accountCode,
        debit: debit.toString(),
        credit: credit.toString(),
      }));
      db.insert(journalLines).values(rows).run();
    },
    list({ from, to }) {
      const matches = and(
        from === undefined ? undefined : gte(journalEntries.date, from),
        to === undefined ? undefined : lte(journalEntries.date, to),
      );
      const entries = db
        .select()
        .from(journalEntries)
        .where(matches)
        .orderBy(desc(journalEntries.date), desc(journalEntries.id))
        .all();
      const lines = db
        .select(getTableColumns(journalLines))
        .from(journalLines)
        .innerJoin(journalEntries, eq(journalLines.entryId, journalEntries.id))
        .where(matches)
        .orderBy(asc(journalLines.entryId), asc(journalLines.position))
        .all();
      const linesOf = Map.groupBy(lines, (line) => line.entryId);
      return entries.map(({ id, date, description, sourceType, sourceId }) => ({
        id,
        date,
        description,
        // The table's own check keeps the type and the id in step.
        source: { type: sourceType, id: sourceId } as JournalSource,
        lines: (linesOf.get(id) ?? []).map(({ accountCode, debit, credit }) => ({
          accountCode,
          debit: Money.of(debit),
          credit: Money.of(credit),
        })),
      }));
    },
  };
}
