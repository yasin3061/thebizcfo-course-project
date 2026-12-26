// `pnpm db:seed`: fills an empty database with sample data. Data that is already there stays as is.
import { createSystemClock } from "@/infrastructure/clock";
import { databaseFile, openDatabase } from "@/infrastructure/db/database";
import { runMigrations } from "@/infrastructure/db/migrate";
import { createSqliteTransactionRunner } from "@/infrastructure/db/sqlite-transaction-runner";
import { seedIfEmpty } from "@/infrastructure/seed/seed";

const db = openDatabase(databaseFile());
runMigrations(db);
const wasSeeded = seedIfEmpty({
  transactions: createSqliteTransactionRunner(db),
  clock: createSystemClock(),
});
db.$client.close();

console.log(
  wasSeeded
    ? "Added the sample data: customers, invoices and expenses for the last six months."
    : "The database already has data, so it was left as it is.",
);
