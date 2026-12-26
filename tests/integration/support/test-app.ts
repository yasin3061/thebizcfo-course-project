import type { AppContext } from "@/application/app-context";
import { createFixedClock } from "@/infrastructure/clock";
import { openDatabase } from "@/infrastructure/db/database";
import { runMigrations } from "@/infrastructure/db/migrate";
import { createSqliteTransactionRunner } from "@/infrastructure/db/sqlite-transaction-runner";

/** The whole app below the screens, on its own empty in-memory database, on a fixed day. */
export function createTestApp({ today = "2026-01-15" } = {}): AppContext {
  const db = openDatabase(":memory:");
  runMigrations(db);
  return { transactions: createSqliteTransactionRunner(db), clock: createFixedClock(today) };
}
