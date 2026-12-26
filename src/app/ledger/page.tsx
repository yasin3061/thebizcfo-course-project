import type { Metadata } from "next";
import { PeriodForm } from "@/app/_components/period-form";
import { getApp } from "@/app/_composition/app";
import { getLedger } from "@/application/use-cases/get-ledger";
import { monthOf } from "@/domain/period";
import { JournalTable } from "./journal-table";

export const metadata: Metadata = { title: "Ledger" };

export default function LedgerPage() {
  const app = getApp();
  const { accounts, entries } = getLedger(app);
  return (
    <>
      <h1>Ledger</h1>
      <h2>Chart of accounts</h2>
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Account</th>
            <th>Type</th>
            <th className="amount">Balance</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((account) => (
            <tr key={account.code}>
              <td>{account.code}</td>
              <td>{account.name}</td>
              <td>{account.type}</td>
              <td className="amount">{account.balance.format()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Journal entries</h2>
      {entries.length > 0 ? (
        <>
          <PeriodForm action="/ledger/journal.csv" period={monthOf(app.clock.today())}>
            <button type="submit" className="button-secondary">
              Download CSV
            </button>
          </PeriodForm>
          <JournalTable entries={entries} />
        </>
      ) : (
        <p className="empty">
          Nothing yet. Sending an invoice or recording an expense posts the first entry.
        </p>
      )}
    </>
  );
}
