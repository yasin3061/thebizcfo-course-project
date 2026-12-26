import type { Account } from "@/domain/account";

export interface AccountRepository {
  /** The whole chart of accounts, in code order. */
  list(): Account[];
}
