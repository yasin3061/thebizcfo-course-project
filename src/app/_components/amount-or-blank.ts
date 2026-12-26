import type { Money } from "@/domain/money";

/** Leaves the side of the books that isn't used empty, as on paper. */
export function amountOrBlank(money: Money): string {
  return money.isZero() ? "" : money.format();
}
