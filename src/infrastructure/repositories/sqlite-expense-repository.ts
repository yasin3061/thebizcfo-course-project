import { and, desc, eq, gte, lte } from "drizzle-orm";
import type { ExpenseRepository } from "@/application/ports/expense-repository";
import type { DatabaseSession } from "@/infrastructure/db/database";
import { expenses } from "@/infrastructure/db/schema";

export function createSqliteExpenseRepository(db: DatabaseSession): ExpenseRepository {
  return {
    add: (details) => db.insert(expenses).values(details).returning().get(),
    find: (id) => db.select().from(expenses).where(eq(expenses.id, id)).get(),
    list: ({ category, month }) =>
      db
        .select()
        .from(expenses)
        .where(
          and(
            category === undefined ? undefined : eq(expenses.category, category),
            // Dates are text, so no date in the month sorts after its "-31", even in February.
            month === undefined
              ? undefined
              : and(gte(expenses.date, `${month}-01`), lte(expenses.date, `${month}-31`)),
          ),
        )
        .orderBy(desc(expenses.date), desc(expenses.id))
        .all(),
  };
}
