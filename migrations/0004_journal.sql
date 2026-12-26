-- The ledger. Every journal entry has two or more lines whose debits equal their credits.
CREATE TABLE journal_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  description TEXT NOT NULL,
  -- The document behind the entry. For a payment, source_id is the id of the invoice it paid.
  source_type TEXT NOT NULL CHECK (source_type IN ('invoice', 'payment', 'expense', 'opening')),
  source_id INTEGER,
  CHECK ((source_type = 'opening') = (source_id IS NULL)),
  -- A document can't be posted twice.
  UNIQUE (source_type, source_id)
) STRICT;

CREATE INDEX journal_entries_by_date ON journal_entries (date);

CREATE TABLE journal_lines (
  entry_id INTEGER NOT NULL REFERENCES journal_entries (id),
  -- 1 for the first line of the entry, 2 for the second, and so on.
  position INTEGER NOT NULL,
  account_code TEXT NOT NULL REFERENCES accounts (code),
  -- Amounts are exact decimal text. The side that isn't used is '0.00'.
  debit TEXT NOT NULL,
  credit TEXT NOT NULL,
  PRIMARY KEY (entry_id, position)
) STRICT;
