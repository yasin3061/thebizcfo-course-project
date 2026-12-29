# Use cases are synchronous and run in one transaction

A use case does its reading and writing inside `transactions.run(work)`, and `work` is synchronous, because SQLite runs inside this process. The transaction takes the write lock at the start, so nothing a use case reads, such as how many invoices are numbered, can change before it writes.

## Consequences

- Network calls and other async work can't happen inside a use case's transaction.
- Moving to a database server would make every port, use case and caller async. That is the main cost of leaving SQLite.
