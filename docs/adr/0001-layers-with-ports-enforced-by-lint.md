# Layers with ports, enforced by lint

The code is split into `domain`, `application`, `infrastructure` and `app`, and dependencies point inwards: use cases reach the database and the clock only through the ports in `src/application/ports`. We chose this over calling the database from Next.js pages and actions so that the accounting rules can be tested without a browser or a server. `eslint.config.mjs` holds the import rules and is the authority on them; `src/app/_composition/app.ts` is the one place where screens meet the infrastructure.

## Consequences

- A small feature touches several files. That is the accepted cost.
- The repository ports have one real adapter, SQLite. The port still earns its place: tests replace parts of it, for example to make a journal write fail halfway through a transaction.
