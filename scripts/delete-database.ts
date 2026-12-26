// The first step of `pnpm db:reset`: deletes the database file, with everything in it.
import { rmSync } from "node:fs";
import { databaseFile } from "@/infrastructure/db/database";

const file = databaseFile();
try {
  // SQLite can leave the other files next to the database when the app was stopped half way.
  for (const suffix of ["", "-journal", "-wal", "-shm"])
    rmSync(`${file}${suffix}`, { force: true });
  console.log("Deleted the old database.");
} catch (error) {
  const code = (error as NodeJS.ErrnoException).code;
  if (code !== "EBUSY" && code !== "EPERM") throw error;
  console.error("The database is in use. Stop the app, then run pnpm db:reset again.");
  process.exitCode = 1;
}
