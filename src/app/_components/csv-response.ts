import { ValidationError } from "@/domain/errors";
import type { Period } from "@/domain/period";

/** Tells Excel that the file is UTF-8. Without it, names like "José" come out garbled. */
const UTF8_MARK = "\uFEFF";

/**
 * Answers a request like `…?from=2026-01-01&to=2026-01-31` with a CSV file to download, or says
 * what is wrong with the dates.
 */
export function csvResponse(
  request: Request,
  name: string,
  writeCsv: (period: Period) => string,
): Response {
  const asked = new URL(request.url).searchParams;
  const period = { from: asked.get("from") ?? "", to: asked.get("to") ?? "" };
  try {
    return new Response(UTF8_MARK + writeCsv(period), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${name}-${period.from}-to-${period.to}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof ValidationError) return new Response(error.message, { status: 400 });
    throw error;
  }
}
