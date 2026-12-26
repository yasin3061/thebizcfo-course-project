import { mkdirSync } from "node:fs";
import path from "node:path";
import Sqlite from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";

export type Database = BetterSQLite3Database & { readonly $client: Sqlite.Database };

/** What a repository needs: the database, or a transaction on it. */
export type DatabaseSession = BaseSQLiteDatabase<"sync", unknown>;

/** The app's own database file. `DATABASE_FILE` points a test run at another one. */
export function databaseFile(): string {
  return process.env.DATABASE_FILE ?? path.join(process.cwd(), "var", "finance-tracker.db");
}

/** Opens the SQLite file, making it when it's missing. `":memory:"` opens an empty throwaway one. */
export function openDatabase(file: string): Database {
  if (file !== ":memory:") mkdirSync(path.dirname(file), { recursive: true });
  const client = new Sqlite(file);
  client.pragma("foreign_keys = ON");
  return drizzle(client);
}
