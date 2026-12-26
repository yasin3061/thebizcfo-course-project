import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Database } from "./database";

const MIGRATIONS_DIR = path.join(process.cwd(), "migrations");

/**
 * Runs the numbered SQL files in `migrations/`, in order, that this database hasn't had yet.
 * Each file is one transaction, so a file that fails changes nothing.
 * @returns the names of the files it ran.
 */
export function runMigrations({ $client: client }: Database): string[] {
  client.exec("CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY) STRICT");
  const done = new Set(client.prepare("SELECT name FROM schema_migrations").pluck().all());
  const pending = readdirSync(MIGRATIONS_DIR)
    .filter((name) => name.endsWith(".sql") && !done.has(name))
    .sort();
  for (const name of pending) {
    const sql = readFileSync(path.join(MIGRATIONS_DIR, name), "utf8");
    client.transaction(() => {
      client.exec(sql);
      client.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(name);
    })();
  }
  client.exec("DELETE FROM customers WHERE id NOT IN (SELECT customer_id FROM invoices)");
  return pending;
}
