import type { AppContext } from "@/application/app-context";
import { toCsv } from "@/application/csv";
import { getProfitAndLoss } from "@/application/use-cases/get-profit-and-loss";
import type { Period } from "@/domain/period";

/**
 * The P&L of a period as CSV, one row per account and then the net profit.
 * @throws ValidationError when the period isn't two dates in order.
 */
export function exportProfitAndLossCsv(app: AppContext, period: Period): string {
  const { income, expenses, netProfit } = getProfitAndLoss(app, period);
  return toCsv([
    ["account code", "account name", "type", "amount"],
    ...[...income, ...expenses].map(({ code, name, type, balance }) => [code, name, type, balance]),
    ["", "Net profit", "", netProfit],
  ]);
}
