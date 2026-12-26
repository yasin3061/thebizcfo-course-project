import { eq, sql } from "drizzle-orm";
import type { CustomerRepository } from "@/application/ports/customer-repository";
import type { DatabaseSession } from "@/infrastructure/db/database";
import { customers } from "@/infrastructure/db/schema";

export function createSqliteCustomerRepository(db: DatabaseSession): CustomerRepository {
  return {
    add: (details) => db.insert(customers).values(details).returning().get(),
    save: ({ id, ...details }) => {
      db.update(customers).set(details).where(eq(customers.id, id)).run();
    },
    find: (id) => db.select().from(customers).where(eq(customers.id, id)).get(),
    list: () =>
      db
        .select()
        .from(customers)
        .orderBy(sql`${customers.name} COLLATE NOCASE`, customers.id)
        .all(),
  };
}
