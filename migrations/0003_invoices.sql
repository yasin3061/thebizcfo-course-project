-- Invoices and what is on them. Amounts and quantities are TEXT, because SQLite has no exact
-- decimal type. Tax and totals aren't stored: the app works them out from the lines.
CREATE TABLE invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  -- Like 'INV-0001'. A draft has none; sending gives it the next one.
  number TEXT UNIQUE,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  issue_date TEXT NOT NULL,
  due_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'sent', 'paid')),
  paid_on TEXT,
  CHECK ((status = 'draft') = (number IS NULL)),
  CHECK ((status = 'paid') = (paid_on IS NOT NULL))
) STRICT;

CREATE INDEX invoices_by_customer ON invoices (customer_id);

CREATE TABLE invoice_lines (
  invoice_id INTEGER NOT NULL REFERENCES invoices (id) ON DELETE CASCADE,
  -- 1 for the first line on the invoice, 2 for the second, and so on.
  position INTEGER NOT NULL,
  description TEXT NOT NULL,
  quantity TEXT NOT NULL,
  unit_price TEXT NOT NULL,
  discount_percent TEXT NOT NULL,
  gst_rate TEXT NOT NULL CHECK (gst_rate IN ('0', '5', '12', '18', '28')),
  PRIMARY KEY (invoice_id, position)
) STRICT;
