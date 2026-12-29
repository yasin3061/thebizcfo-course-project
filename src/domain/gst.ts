import { Money } from "./money";

/** The GST rates we charge, in percent. Half of each is CGST and half is SGST. */
export const GST_RATES = ["0", "5", "12", "18", "28"] as const;

export type GstRate = (typeof GST_RATES)[number];

export function isGstRate(text: string): text is GstRate {
  return (GST_RATES as readonly string[]).includes(text);
}

const anyRate = new Intl.ListFormat("en-GB", { type: "disjunction" }).format(GST_RATES);

/** What to tell the owner when a GST rate isn't one of them. */
export const GST_RATE_PROBLEM = `Choose a GST rate: ${anyRate}.`;

/** What is sold on one line. The numbers are text, as everywhere in our money maths. */
export interface LineInput {
  readonly quantity: string;
  readonly unitPrice: string;
  readonly discountPercent: string;
  readonly gstRate: GstRate;
}

export interface LineAmounts {
  readonly gross: Money;
  readonly discount: Money;
  /** What GST is charged on: gross less discount. */
  readonly taxable: Money;
  readonly cgst: Money;
  readonly sgst: Money;
  readonly total: Money;
}

export interface Totals {
  /** The taxable values added up. */
  readonly subtotal: Money;
  readonly cgst: Money;
  readonly sgst: Money;
  readonly total: Money;
}

const percentOf = (amount: Money, percent: string) => amount.multiply(percent).multiply("0.01");

/** Every amount is rounded to the paisa on its own, so what the owner sees adds up. */
export function calculateLine(line: LineInput): LineAmounts {
  // A part quantity (1.5 hours) can give part of a paisa here, which the taxable value rounds off.
  const gross = Money.of(line.unitPrice).multiply(line.quantity);
  const discount = percentOf(gross, line.discountPercent).round();
  const taxable = gross.subtract(discount).round();
  const cgst = percentOf(taxable, line.gstRate).multiply("0.5").round();
  const sgst = percentOf(taxable, line.gstRate).multiply("0.5").round();
  return { gross, discount, taxable, cgst, sgst, total: Money.sum([taxable, cgst, sgst]) };
}

/** Adds up the rounded line amounts. */
export function calculateTotals(lines: readonly LineInput[]): Totals {
  const amounts = lines.map(calculateLine);
  return {
    subtotal: Money.sum(amounts.map((line) => line.taxable)),
    cgst: Money.sum(amounts.map((line) => line.cgst)),
    sgst: Money.sum(amounts.map((line) => line.sgst)),
    total: Money.sum(amounts.map((line) => line.total)),
  };
}
