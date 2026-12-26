import { isDate } from "./dates";
import { ValidationError } from "./errors";
import { calculateLine, isGstRate, type GstRate, type LineAmounts } from "./gst";
import { isPrice, Money } from "./money";

/** What an expense can be for. Each category has its own account in the chart of accounts. */
export const EXPENSE_CATEGORIES = [
  "Rent",
  "Salaries",
  "Office Supplies",
  "Travel",
  "Utilities",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

function isExpenseCategory(text: string): text is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(text);
}

export interface ExpenseDetails {
  readonly date: string;
  /** Who was paid. */
  readonly vendor: string;
  readonly category: ExpenseCategory;
  readonly description: string;
  /** Before tax. */
  readonly amount: string;
  readonly gstRate: GstRate;
}

/** An expense in the books. It is locked: nothing changes it once it is recorded. */
export interface Expense extends ExpenseDetails {
  readonly id: number;
}

/** An expense as typed on the form, before it is checked. */
export type TypedExpense = { readonly [Field in keyof ExpenseDetails]: string };

/**
 * Tidies an expense as it was typed, and checks it. The money has already left the bank, so its
 * date can't be after `today`.
 * @throws ValidationError naming everything that is missing or wrong.
 */
export function checkExpense(typed: TypedExpense, today: string): ExpenseDetails {
  const date = typed.date.trim();
  const vendor = typed.vendor.trim();
  const description = typed.description.trim();
  const amount = typed.amount.trim();
  const { category, gstRate } = typed;

  const problems: Record<string, string> = {};
  if (!isDate(date)) problems.date = "Enter the date of the expense.";
  else if (date > today) problems.date = "Enter today's date or an earlier one.";
  if (!vendor) problems.vendor = "Enter who was paid.";
  if (!isExpenseCategory(category)) problems.category = "Choose a category.";
  if (!description) problems.description = "Enter a description.";
  if (!isPrice(amount) || Money.of(amount).isZero()) {
    problems.amount = "Enter an amount above 0, like 1500 or 1500.50, without commas.";
  }
  if (!isGstRate(gstRate)) problems.gstRate = "Choose a GST rate: 0, 5, 12, 18 or 28.";
  // Checking the two lists again tells TypeScript that these are the values we know.
  if (Object.keys(problems).length > 0 || !isExpenseCategory(category) || !isGstRate(gstRate)) {
    throw new ValidationError(problems);
  }

  return { date, vendor, category, description, amount, gstRate };
}

/** The same maths as one invoice line, for one of something without a discount. */
export function calculateExpense({ amount, gstRate }: ExpenseDetails): LineAmounts {
  return calculateLine({ quantity: "1", unitPrice: amount, discountPercent: "0", gstRate });
}
