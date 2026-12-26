import type { Metadata } from "next";
import { z } from "zod";
import { amountOrBlank } from "@/app/_components/amount-or-blank";
import { Field } from "@/app/_components/field";
import { resultOrProblems } from "@/app/_components/result-or-problems";
import { getApp } from "@/app/_composition/app";
import { getAccountBalances } from "@/application/use-cases/get-account-balances";
import { formatDate } from "@/domain/dates";

export const metadata: Metadata = { title: "Account balances" };

export default async function AccountBalancesPage({
  searchParams,
}: PageProps<"/reports/balances">) {
  const app = getApp();
  // Without a date in the address, this is the report as of today.
  const asOf = z
    .string()
    .catch(app.clock.today())
    .parse((await searchParams).asOf);
  const { result: report, problems = {} } = resultOrProblems(() => getAccountBalances(app, asOf));
  return (
    <>
      {/* The key starts the box afresh when the address changes, so it shows what is listed. */}
      <form key={asOf} action="/reports/balances" className="filter-form">
        <Field name="asOf" label="As of" problem={problems.asOf}>
          {(box) => <input type="date" required defaultValue={asOf} {...box} />}
        </Field>
        <button type="submit" className="button">
          Show
        </button>
      </form>
      {report && (
        <>
          <h2>Account balances as of {formatDate(asOf)}</h2>
          <table className="report">
            <thead>
              <tr>
                <th>Code</th>
                <th>Account</th>
                <th>Type</th>
                <th className="amount">Debit</th>
                <th className="amount">Credit</th>
              </tr>
            </thead>
            <tbody>
              {report.accounts.map((account) => (
                <tr key={account.code}>
                  <td>{account.code}</td>
                  <td>{account.name}</td>
                  <td>{account.type}</td>
                  <td className="amount">{amountOrBlank(account.debit)}</td>
                  <td className="amount">{amountOrBlank(account.credit)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={3} scope="row">
                  Total
                </th>
                <td className="amount">{report.totalDebits.format()}</td>
                <td className="amount">{report.totalCredits.format()}</td>
              </tr>
            </tfoot>
          </table>
        </>
      )}
    </>
  );
}
