import Link from "next/link";
import { amountOrBlank } from "@/app/_components/amount-or-blank";
import type { JournalEntryView } from "@/application/use-cases/list-journal-entries";
import { formatDate } from "@/domain/dates";
import type { JournalSource } from "@/domain/journal-entry";

export function JournalTable({ entries }: { readonly entries: readonly JournalEntryView[] }) {
  return (
    <table className="journal">
      <thead>
        <tr>
          <th>No.</th>
          <th>Date</th>
          <th>Description</th>
          <th>Source</th>
          <th>Account</th>
          <th className="amount">Debit</th>
          <th className="amount">Credit</th>
        </tr>
      </thead>
      {entries.map((entry) => (
        <tbody key={entry.id}>
          {entry.lines.map((line, index) => (
            <tr key={index}>
              {index === 0 && (
                <>
                  <td rowSpan={entry.lines.length}>{entry.id}</td>
                  <td rowSpan={entry.lines.length} className="date">
                    {formatDate(entry.date)}
                  </td>
                  <td rowSpan={entry.lines.length}>{entry.description}</td>
                  <td rowSpan={entry.lines.length}>
                    <SourceLink source={entry.source} />
                  </td>
                </>
              )}
              <td>
                {line.accountCode} {line.accountName}
              </td>
              <td className="amount">{amountOrBlank(line.debit)}</td>
              <td className="amount">{amountOrBlank(line.credit)}</td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

/** A link to the document an entry came from. */
function SourceLink({ source }: { readonly source: JournalSource }) {
  switch (source.type) {
    case "invoice":
    case "payment":
      return <Link href={`/invoices/${source.id}`}>Invoice</Link>;
    case "expense":
      return <Link href={`/expenses/${source.id}`}>Expense</Link>;
    case "opening":
      return "Opening balance";
  }
}
