-- The chart of accounts: the fixed list of accounts that every journal entry posts to.
CREATE TABLE accounts (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('Asset', 'Liability', 'Equity', 'Income', 'Expense'))
) STRICT;

INSERT INTO accounts (code, name, type) VALUES
  ('1000', 'Bank', 'Asset'),
  ('1100', 'Accounts Receivable', 'Asset'),
  ('1200', 'Input CGST', 'Asset'),
  ('1210', 'Input SGST', 'Asset'),
  ('2200', 'Output CGST', 'Liability'),
  ('2210', 'Output SGST', 'Liability'),
  ('3000', 'Owner''s Capital', 'Equity'),
  ('4000', 'Sales', 'Income'),
  ('5000', 'Rent', 'Expense'),
  ('5100', 'Salaries', 'Expense'),
  ('5200', 'Office Supplies', 'Expense'),
  ('5300', 'Travel', 'Expense'),
  ('5400', 'Utilities', 'Expense');
