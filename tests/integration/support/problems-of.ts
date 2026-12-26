import { ValidationError } from "@/domain/errors";

/** The problems an action was refused for, by field. Fails the test when it wasn't refused. */
export function problemsOf(action: () => unknown): Readonly<Record<string, string>> {
  try {
    action();
  } catch (error) {
    if (error instanceof ValidationError) return error.problems;
    throw error;
  }
  throw new Error("Expected a ValidationError, but the action went through");
}
