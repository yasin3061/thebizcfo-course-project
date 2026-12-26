import type { AccountRepository } from "@/application/ports/account-repository";
import type { DatabaseSession } from "@/infrastructure/db/database";
import { accounts } from "@/infrastructure/db/schema";

export function createSqliteAccountRepository(db: DatabaseSession): AccountRepository {
  return {
    list: () => db.select().from(accounts).orderBy(accounts.code).all(),
  };
}
