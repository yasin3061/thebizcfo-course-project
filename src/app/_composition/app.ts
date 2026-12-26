// The one place where the app's screens meet the real database and clock.
import type { AppContext } from "@/application/app-context";
import { createSystemClock } from "@/infrastructure/clock";
import { databaseFile, openDatabase } from "@/infrastructure/db/database";
import { createSqliteTransactionRunner } from "@/infrastructure/db/sqlite-transaction-runner";

// `next dev` reloads this file when code changes; keeping the app here keeps one open database.
const store = globalThis as { financeTracker?: AppContext };

export function getApp(): AppContext {
  store.financeTracker ??= {
    transactions: createSqliteTransactionRunner(openDatabase(databaseFile())),
    clock: createSystemClock(),
  };
  return store.financeTracker;
}
