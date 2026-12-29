// What a screen does with a use case: how it went, for a form, a page or a file to download. This is
// the one place that knows which errors the owner can do something about. Any other is a fault in the
// app: it goes on to `error.tsx`.
import { notFound } from "next/navigation";
import { z } from "zod";
import { getApp } from "@/app/_composition/app";
import type { AppContext } from "@/application/app-context";
import { NotFoundError, ValidationError, type Problems } from "@/domain/errors";
import type { Period } from "@/domain/period";

type Outcome<T> =
  | { readonly kind: "done"; readonly result: T }
  | { readonly kind: "refused"; readonly problems: Problems; readonly message: string }
  | { readonly kind: "missing"; readonly message: string };

function outcomeOf<T>(useCase: () => T): Outcome<T> {
  try {
    return { kind: "done", result: useCase() };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { kind: "refused", problems: error.problems, message: error.message };
    }
    if (error instanceof NotFoundError) return { kind: "missing", message: error.message };
    throw error;
  }
}

type ResultOrProblems<T> =
  | { readonly result: T; readonly problems?: undefined }
  | { readonly result?: undefined; readonly problems: Problems };

/**
 * For a form: what the use case gave, or what the owner has to put right. When the thing the form is
 * about is gone, that is the problem `status`, and the owner keeps what they typed.
 */
export function resultOrProblems<T>(useCase: () => T): ResultOrProblems<T> {
  const outcome = outcomeOf(useCase);
  switch (outcome.kind) {
    case "done":
      return { result: outcome.result };
    case "refused":
      return { problems: outcome.problems };
    case "missing":
      return { problems: { status: outcome.message } };
  }
}

const idFromAddress = z.coerce.number().int().positive();

/**
 * For a page: what an address like `/customers/12` points at, or the "Not found" page. `load` is the
 * use case that gets it, like `getCustomer`.
 */
export function loadOrNotFound<T>(
  idInAddress: string,
  load: (app: AppContext, id: number) => T,
): T {
  const id = idFromAddress.safeParse(idInAddress);
  if (!id.success) notFound();
  const outcome = outcomeOf(() => load(getApp(), id.data));
  switch (outcome.kind) {
    case "done":
      return outcome.result;
    case "refused":
      throw new Error(`A page was refused what it shows: ${outcome.message}`);
    case "missing":
      return notFound();
  }
}

/** Tells Excel that the file is UTF-8. Without it, names like "José" come out garbled. */
const UTF8_MARK = "\uFEFF";

/**
 * For a download: answers a request like `…?from=2026-01-01&to=2026-01-31` with a CSV file, or says
 * what is wrong with the dates.
 */
export function csvResponse(
  request: Request,
  name: string,
  writeCsv: (period: Period) => string,
): Response {
  const asked = new URL(request.url).searchParams;
  const period = { from: asked.get("from") ?? "", to: asked.get("to") ?? "" };
  const outcome = outcomeOf(() => writeCsv(period));
  switch (outcome.kind) {
    case "done":
      return new Response(UTF8_MARK + outcome.result, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${name}-${period.from}-to-${period.to}.csv"`,
          "Cache-Control": "no-store",
        },
      });
    case "refused":
      return new Response(outcome.message, { status: 400 });
    case "missing":
      return new Response(outcome.message, { status: 404 });
  }
}
