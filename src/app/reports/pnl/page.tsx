import type { Metadata } from "next";
import { z } from "zod";
import { PeriodForm } from "@/app/_components/period-form";
import { resultOrProblems } from "@/app/_components/result-or-problems";
import { getApp } from "@/app/_composition/app";
import { getProfitAndLoss, type ProfitAndLoss } from "@/application/use-cases/get-profit-and-loss";
import type { AccountBalance } from "@/domain/account";
import { formatDate } from "@/domain/dates";
import type { Money } from "@/domain/money";
import { monthOf } from "@/domain/period";

export const metadata: Metadata = { title: "Profit & Loss" };

export default async function ProfitAndLossPage({ searchParams }: PageProps<"/reports/pnl">) {
  const app = getApp();
  // Without dates in the address, this is the report for the current month.
  const thisMonth = monthOf(app.clock.today());
  const dates = z.object({
    from: z.string().catch(thisMonth.from),
    to: z.string().catch(thisMonth.to),
  });
  const period = dates.parse(await searchParams);
  const { result: report, problems = {} } = resultOrProblems(() => getProfitAndLoss(app, period));
  return (
    <>
      <PeriodForm action="/reports/pnl" period={period} problems={problems}>
        <button type="submit" className="button">
          Show
        </button>
        <button type="submit" formAction="/reports/pnl.csv" className="button-secondary">
          Download CSV
        </button>
      </PeriodForm>
      {report && (
        <>
          <h2>
            Profit & Loss, {formatDate(period.from)} to {formatDate(period.to)}
          </h2>
          <ProfitAndLossTable report={report} />
        </>
      )}
    </>
  );
}

function ProfitAndLossTable({ report }: { readonly report: ProfitAndLoss }) {
  return (
    <table className="report">
      <thead>
        <tr>
          <th>Account</th>
          <th className="amount">Amount before GST</th>
        </tr>
      </thead>
      <Section
        title="Income"
        accounts={report.income}
        totalLabel="Total income"
        total={report.totalIncome}
      />
      <Section
        title="Expenses"
        accounts={report.expenses}
        totalLabel="Total expenses"
        total={report.totalExpenses}
      />
      <tfoot>
        <tr>
          <th scope="row">Net profit</th>
          <td className="amount">{report.netProfit.format()}</td>
        </tr>
      </tfoot>
    </table>
  );
}

interface SectionProps {
  readonly title: string;
  readonly accounts: readonly AccountBalance[];
  readonly totalLabel: string;
  readonly total: Money;
}

function Section({ title, accounts, totalLabel, total }: SectionProps) {
  return (
    <tbody>
      <tr>
        <th colSpan={2} scope="rowgroup">
          {title}
        </th>
      </tr>
      {accounts.map((account) => (
        <tr key={account.code}>
          <td>
            {account.code} {account.name}
          </td>
          <td className="amount">{account.balance.format()}</td>
        </tr>
      ))}
      <tr className="total">
        <th scope="row">{totalLabel}</th>
        <td className="amount">{total.format()}</td>
      </tr>
    </tbody>
  );
}
