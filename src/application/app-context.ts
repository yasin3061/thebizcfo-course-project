import type { Clock } from "./ports/clock";
import type { TransactionRunner } from "./ports/transaction-runner";

/** What every use case is given: the outside world, reached only through ports. */
export interface AppContext {
  readonly transactions: TransactionRunner;
  readonly clock: Clock;
}
