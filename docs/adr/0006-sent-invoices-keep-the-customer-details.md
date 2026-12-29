# Sent invoices keep the customer details they were sent with

Sending an invoice copies the customer's name, email, phone, address and GSTIN onto it, and every screen shows that copy from then on. A sent invoice is a tax document, so correcting or moving a customer must not rewrite it. A draft has no copy and shows the customer as they are now. We chose copying over keeping a history of each customer, because the invoice is the only thing that needs the old details.

This doesn't change ADR-0003: totals can be worked out again from an invoice's own lines, but a customer's old address can't be worked out from anything.

## Consequences

- Fixing a typing mistake in a customer doesn't fix it on invoices already sent.
- Invoices sent before this was built got the details the customer had on the day of the migration, because the earlier ones were never saved.
- The business's own name, address and GSTIN come from `src/domain/business.ts` and aren't copied, so changing them there changes every invoice.
