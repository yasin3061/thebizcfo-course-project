# Money is exact decimal text

Amounts, quantities and rates are text everywhere they are stored or passed around, and all maths on them goes through `Money`. SQLite has no exact decimal type and JavaScript numbers can't hold most paise exactly, so either would let the books drift by a paisa.

## Consequences

- SQL can't add up amounts: `SUM` would turn them into floating-point numbers. Totals are added up in the application.
