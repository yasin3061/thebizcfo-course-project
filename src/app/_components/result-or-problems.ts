import { ValidationError, type Problems } from "@/domain/errors";

type ResultOrProblems<T> =
  | { readonly result: T; readonly problems?: undefined }
  | { readonly result?: undefined; readonly problems: Problems };

/** Runs one use case. Returns what it gave, or what the owner has to put right. */
export function resultOrProblems<T>(useCase: () => T): ResultOrProblems<T> {
  try {
    return { result: useCase() };
  } catch (error) {
    if (error instanceof ValidationError) return { problems: error.problems };
    throw error;
  }
}
