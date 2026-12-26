/** What is wrong with what the owner entered: one message per field. Empty when nothing is. */
export type Problems = Readonly<Record<string, string>>;

/** What the owner entered breaks a rule. The screen shows its `problems`. */
export class ValidationError extends Error {
  constructor(readonly problems: Problems) {
    super(Object.values(problems).join(" "));
    this.name = "ValidationError";
  }
}

/** The thing asked for isn't in the books. */
export class NotFoundError extends Error {
  override readonly name = "NotFoundError";
}
