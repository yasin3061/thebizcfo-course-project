import type { Money } from "@/domain/money";

/** Text is quoted when it has to be. Amounts and whole numbers are written as they are. */
export type CsvCell = string | number | Money;

/** Rows of a CSV file, as RFC 4180 describes it. */
export function toCsv(rows: readonly (readonly CsvCell[])[]): string {
  return rows.map((row) => `${row.map(writeCell).join(",")}\r\n`).join("");
}

function writeCell(cell: CsvCell): string {
  return typeof cell === "string" ? quote(cell) : cell.toString();
}

const quote = (text: string) => (/[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);
