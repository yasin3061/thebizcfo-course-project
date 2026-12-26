import type { AccountRepository } from "./account-repository";
import type { CustomerRepository } from "./customer-repository";
import type { ExpenseRepository } from "./expense-repository";
import type { InvoiceRepository } from "./invoice-repository";
import type { JournalRepository } from "./journal-repository";

/** Every repository a use case can reach, all working inside the same transaction. */
export interface Repositories {
  readonly accounts: AccountRepository;
  readonly customers: CustomerRepository;
  readonly expenses: ExpenseRepository;
  readonly invoices: InvoiceRepository;
  readonly journal: JournalRepository;
}

export interface TransactionRunner {
  /**
   * Runs `work` as one transaction: everything it saves is kept, or, when it throws, none of it is.
   * `work` is synchronous, because SQLite runs inside this process.
   */
  run<T>(work: (repositories: Repositories) => T): T;
}
