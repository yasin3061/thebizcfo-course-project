-- Who a sent invoice is billed to: the customer's details, copied when it is sent, so that editing
-- the customer later doesn't change it. A draft has none and shows the customer as they are now.
ALTER TABLE invoices ADD COLUMN bill_to_name TEXT;
ALTER TABLE invoices ADD COLUMN bill_to_email TEXT;
ALTER TABLE invoices ADD COLUMN bill_to_phone TEXT;
ALTER TABLE invoices ADD COLUMN bill_to_address TEXT;

-- Invoices sent before this keep what they show today. What they showed when sent wasn't saved.
UPDATE invoices
SET (bill_to_name, bill_to_email, bill_to_phone, bill_to_address) =
  (SELECT name, email, phone, address FROM customers WHERE customers.id = invoices.customer_id)
WHERE status <> 'draft';

-- Added last, because SQLite tests the CHECKs of a new column against the rows already there.
-- A customer without a GSTIN has NULL here, on a sent invoice too.
ALTER TABLE invoices ADD COLUMN bill_to_gstin TEXT
  CHECK ((status = 'draft') = (bill_to_name IS NULL))
  CHECK ((status = 'draft') = (bill_to_email IS NULL))
  CHECK ((status = 'draft') = (bill_to_phone IS NULL))
  CHECK ((status = 'draft') = (bill_to_address IS NULL))
  CHECK (status <> 'draft' OR bill_to_gstin IS NULL);

UPDATE invoices
SET bill_to_gstin = (SELECT gstin FROM customers WHERE customers.id = invoices.customer_id)
WHERE status <> 'draft';
