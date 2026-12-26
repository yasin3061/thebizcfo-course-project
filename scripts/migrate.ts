// `pnpm db:migrate`: brings the database up to date. Running it again changes nothing.
import { databaseFile, openDatabase } from "@/infrastructure/db/database";
import { runMigrations } from "@/infrastructure/db/migrate";

const db = openDatabase(databaseFile());
const applied = runMigrations(db);
db.$client.close();

for (const name of applied) console.log(`Applied ${name}`);
console.log(applied.length > 0 ? "The database is up to date." : "The database was up to date.");
