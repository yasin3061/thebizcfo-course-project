-- The people and businesses we send invoices to. A customer without a GSTIN has NULL there.
CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  gstin TEXT
) STRICT;
