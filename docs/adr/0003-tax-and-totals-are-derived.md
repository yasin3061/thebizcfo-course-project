# Tax and totals are derived, not stored

Invoices and expenses store only what was typed in. Discount, CGST, SGST and totals are worked out by `src/domain/gst.ts` each time they are needed, so a stored total can never disagree with its lines. Every amount is rounded to the paisa on its own line before it is added up, so what the owner sees on the page adds up.

## Consequences

- The ledger does store amounts, as they were on the day of posting. Changing the tax maths or the rounding would therefore change how old sent invoices read, while their journal entries stay as they were. Such a change needs a plan for existing documents.
