import { loadAccountBalances } from "@/application/account-balances";
import type { AppContext } from "@/application/app-context";
import type { AccountBalance } from "@/domain/account";

/** The chart of accounts with each account's balance. */
export function listAccounts(app: AppContext): AccountBalance[] {
  return app.transactions.run((repositories) => loadAccountBalances(repositories, {}));
}
