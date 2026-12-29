# The ledger is append-only and posted with its document

Sending an invoice, marking it paid and recording an expense each save the document and post its journal entry in one transaction, so the two can't disagree. Journal entries are never changed or removed, and the documents behind them are locked. Reports read from the ledger, not from the documents.

## Consequences

- There is no way yet to correct a mistake in a sent invoice or a recorded expense. When one is needed, it should post a new reversing entry rather than edit an old one.
- Invoice numbers come from counting the numbered invoices, which is gapless only because a sent invoice can't be deleted.
