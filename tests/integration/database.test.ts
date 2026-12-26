import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { createCustomer } from "@/application/use-cases/create-customer";
import { listAccounts } from "@/application/use-cases/list-accounts";
import { listCustomers } from "@/application/use-cases/list-customers";
import { createFixedClock } from "@/infrastructure/clock";
import { openDatabase } from "@/infrastructure/db/database";
import { runMigrations } from "@/infrastructure/db/migrate";
import { createSqliteTransactionRunner } from "@/infrastructure/db/sqlite-transaction-runner";
import { createTestApp } from "./support/test-app";

const sharma = {
  name: "Sharma Traders",
  email: "accounts@sharmatraders.example",
  phone: "98200 11111",
  address: "12 Market Road, Pune 411001",
  gstin: null,
};

it("keeps the data when the app is closed, migrated again and reopened", () => {
  const folder = mkdtempSync(path.join(tmpdir(), "finance-tracker-"));
  const file = path.join(folder, "var", "test.db");
  const openApp = () => {
    const db = openDatabase(file);
    const migrated = runMigrations(db);
    const app = {
      transactions: createSqliteTransactionRunner(db),
      clock: createFixedClock("2026-01-15"),
    };
    return { app, migrated, close: () => db.$client.close() };
  };

  try {
    const first = openApp();
    expect(first.migrated[0]).toBe("0001_accounts.sql");
    createCustomer(first.app, sharma);
    first.close();

    const second = openApp();
    expect(second.migrated).toEqual([]);
    expect(listCustomers(second.app)).toMatchObject([sharma]);
    expect(listAccounts(second.app)).toHaveLength(13);
    second.close();
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

it("saves nothing from a transaction that fails part way", () => {
  const app = createTestApp();

  expect(() =>
    app.transactions.run(({ customers }) => {
      customers.add(sharma);
      throw new Error("something went wrong");
    }),
  ).toThrow("something went wrong");

  expect(listCustomers(app)).toEqual([]);
});
