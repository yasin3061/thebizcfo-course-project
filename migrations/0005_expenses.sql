-- What the business spends. Tax and totals aren't stored: the app works them out from the amount.
CREATE TABLE expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  vendor TEXT NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('Rent', 'Salaries', 'Office Supplies', 'Travel', 'Utilities')),
  description TEXT NOT NULL,
  -- Before tax, as exact decimal text.
  amount TEXT NOT NULL,
  gst_rate TEXT NOT NULL CHECK (gst_rate IN ('0', '5', '12', '18', '28'))
) STRICT;

CREATE INDEX expenses_by_date ON expenses (date);
