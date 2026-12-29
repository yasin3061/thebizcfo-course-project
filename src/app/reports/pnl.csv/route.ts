import { csvResponse } from "@/app/_components/use-case-outcome";
import { getApp } from "@/app/_composition/app";
import { exportProfitAndLossCsv } from "@/application/use-cases/export-profit-and-loss-csv";

/** `GET /reports/pnl.csv?from=2026-01-01&to=2026-01-31`: the P&L as a CSV file. */
export function GET(request: Request): Response {
  return csvResponse(request, "profit-and-loss", (period) =>
    exportProfitAndLossCsv(getApp(), period),
  );
}
