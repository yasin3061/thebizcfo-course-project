import type { AppContext } from "@/application/app-context";

/** The same app and database, except that saving a journal entry fails. */
export function withBrokenJournal(app: AppContext): AppContext {
  const add = () => {
    throw new Error("disk full");
  };
  return {
    ...app,
    transactions: {
      run: (work) =>
        app.transactions.run((repositories) =>
          work({ ...repositories, journal: { ...repositories.journal, add } }),
        ),
    },
  };
}
