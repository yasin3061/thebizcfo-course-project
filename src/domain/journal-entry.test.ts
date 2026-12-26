import { expect, it } from "vitest";
import { createJournalEntry, credit, debit } from "./journal-entry";
import { Money } from "./money";

const entryWith = (...lines: Parameters<typeof createJournalEntry>[0]["lines"][number][]) =>
  createJournalEntry({
    date: "2026-01-15",
    description: "Invoice INV-0001",
    source: { type: "invoice", id: 1 },
    lines,
  });

it("accepts an entry whose debits equal its credits", () => {
  const entry = entryWith(
    debit("1100", Money.of("118")),
    credit("4000", Money.of("100")),
    credit("2200", Money.of("9")),
    credit("2210", Money.of("9")),
  );

  expect(entry.lines).toHaveLength(4);
});

it("rejects an entry that is one paisa out", () => {
  expect(() =>
    entryWith(debit("1100", Money.of("118.00")), credit("4000", Money.of("117.99"))),
  ).toThrow("doesn't balance: debits ₹118.00, credits ₹117.99");
});

it("leaves out lines of nothing", () => {
  const entry = entryWith(
    debit("1100", Money.of("100")),
    credit("4000", Money.of("100")),
    credit("2200", Money.zero),
  );

  expect(entry.lines.map((line) => line.accountCode)).toEqual(["1100", "4000"]);
});

it("rejects an entry with nothing in it", () => {
  expect(() => entryWith(debit("1100", Money.zero), credit("4000", Money.zero))).toThrow(
    "needs at least two lines",
  );
});

it("rejects negative amounts and parts of a paisa, even when they balance", () => {
  for (const amount of ["-5", "0.005"]) {
    expect(() =>
      entryWith(debit("1100", Money.of(amount)), credit("4000", Money.of(amount))),
    ).toThrow("whole paise above zero");
  }
});
