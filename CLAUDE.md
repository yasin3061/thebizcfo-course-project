# Finance Tracker

Invoices, expenses and a double-entry ledger for one small Indian business. Single user, one local SQLite file.

## Read first

- `GLOSSARY.md`: the domain language. Read it before naming anything or writing screen text, and use its terms exactly.
- `docs/adr/`: why the code is shaped this way. Read the titles before changing structure, money, tax, posting or storage, and open the ones that apply. When a change goes against an ADR, say so before making it.
- `client-inbox/`: briefs from the client. Read the brief named in the task before changing the app.

## Where things go

- `src/domain`: rules and maths. `src/application/use-cases`: one file per thing the owner can do or see. `src/infrastructure`: SQLite and the clock. `src/app`: screens, which reach the database only through `_composition/app.ts`.
- ESLint enforces the imports between these. When it complains, fix the import and leave the rule.
- Rules about what the owner may enter live in `src/domain` and throw `ValidationError`, with one message per field. Zod in `src/app` checks only the shape of the input.
- Sending an invoice and marking it paid are in `src/domain/invoice-transitions.ts`: each gives the new invoice and its journal entry together.
- Screens call use cases through `src/app/_components/use-case-outcome.ts`, which turns their errors into form problems, a "Not found" page or an error response. A new kind of error is handled there.

## Checks

A change is done when these pass. They are independent, so run them at the same time:

`pnpm typecheck` · `pnpm lint` · `pnpm format:check`

**Tests run only when the person asks for them.** When a change is finished without them, say that tests weren't run and name the ones that cover it:

- `pnpm test`: unit tests only.
- `pnpm test:integration`: use cases and the database.
- `pnpm test:smoke`: screens. It builds the app and uses its own port and database.

Commit, push and merge straight away when asked, without running checks or tests first.

## Gotchas

- `var/finance-tracker.db` holds the owner's data, and `pnpm db:reset` deletes it. For experiments, set `DATABASE_FILE` to another path under `var/`.
- GST rates and expense categories are listed in `src/domain` and repeated in SQL. Adding one also takes a migration; `tests/integration/domain-lists.test.ts` fails until there is one.
- Migrations run once, tracked by file name. Change the schema with a new numbered file in `migrations/`, and update `src/infrastructure/db/schema.ts` to match.
- Rebuilding a table in a migration (the only way to change a `CHECK`) can silently delete rows: dropping `invoices` cascades to `invoice_lines`, and foreign keys can't be switched off inside the runner's transaction. Try such a migration on a copy of a database with data and compare row counts.
- `start.bat` serves a production build, so code changes show only after a restart. `pnpm dev` shows them live.
