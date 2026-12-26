import { notFound } from "next/navigation";
import { z } from "zod";
import { getApp } from "@/app/_composition/app";
import type { AppContext } from "@/application/app-context";
import { NotFoundError } from "@/domain/errors";

const idFromAddress = z.coerce.number().int().positive();

/**
 * What an address like `/customers/12` points at, or the "Not found" page. `load` is the use case
 * that gets it, like `getCustomer`.
 */
export function loadOrNotFound<T>(
  idInAddress: string,
  load: (app: AppContext, id: number) => T,
): T {
  const id = idFromAddress.safeParse(idInAddress);
  if (!id.success) notFound();
  try {
    return load(getApp(), id.data);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}
