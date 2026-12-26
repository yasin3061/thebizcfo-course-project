import type { Repositories, TransactionRunner } from "@/application/ports/transaction-runner";
import { createSqliteAccountRepository } from "@/infrastructure/repositories/sqlite-account-repository";
import { createSqliteCustomerRepository } from "@/infrastructure/repositories/sqlite-customer-repository";
import { createSqliteExpenseRepository } from "@/infrastructure/repositories/sqlite-expense-repository";
import { createSqliteInvoiceRepository } from "@/infrastructure/repositories/sqlite-invoice-repository";
import { createSqliteJournalRepository } from "@/infrastructure/repositories/sqlite-journal-repository";
import type { Database, DatabaseSession } from "./database";

function createRepositories(db: DatabaseSession): Repositories {
  return {
    accounts: createSqliteAccountRepository(db),
    customers: createSqliteCustomerRepository(db),
    expenses: createSqliteExpenseRepository(db),
    invoices: createSqliteInvoiceRepository(db),
    journal: createSqliteJournalRepository(db),
  };
}

export function createSqliteTransactionRunner(db: Database): TransactionRunner {
  return {
    // "immediate" takes the write lock at the start, so what `work` reads can't change under it.
    run: (work) => db.transaction((tx) => work(createRepositories(tx)), { behavior: "immediate" }),
  };
}
