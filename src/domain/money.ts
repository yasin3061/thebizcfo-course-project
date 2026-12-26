import DecimalJs from "decimal.js";

const Decimal = DecimalJs.clone({ precision: 40, rounding: DecimalJs.ROUND_HALF_UP });
const PLAIN_NUMBER = /^-?\d+(\.\d+)?$/;
const PRICE = /^\d{1,9}(\.\d{1,2})?$/;

/** Whether typed text is a price we take: up to 9 digits and whole paise, like "1500.50". */
export function isPrice(text: string): boolean {
  return PRICE.test(text);
}

/**
 * An exact amount of rupees. All money maths goes through here, never through JavaScript numbers.
 * Amounts and factors come in as text ("49.99"), because a JavaScript number may already be off.
 */
export class Money {
  static readonly zero = new Money(new Decimal(0));

  private constructor(private readonly amount: DecimalJs) {}

  static of(amount: string): Money {
    if (!PLAIN_NUMBER.test(amount)) throw new Error(`"${amount}" is not an amount of money`);
    return new Money(new Decimal(amount));
  }

  static sum(amounts: readonly Money[]): Money {
    return amounts.reduce((total, amount) => total.add(amount), Money.zero);
  }

  add(other: Money): Money {
    return new Money(this.amount.plus(other.amount));
  }

  subtract(other: Money): Money {
    return new Money(this.amount.minus(other.amount));
  }

  /** Multiplies by a quantity or a rate. The result stays exact until `round()`. */
  multiply(factor: string): Money {
    if (!PLAIN_NUMBER.test(factor)) throw new Error(`"${factor}" is not a number`);
    return new Money(this.amount.times(new Decimal(factor)));
  }

  /** Rounds to the paisa (2 decimal places). Half a paisa rounds up, away from zero. */
  round(): Money {
    return new Money(this.amount.toDecimalPlaces(2));
  }

  equals(other: Money): boolean {
    return this.amount.equals(other.amount);
  }

  isZero(): boolean {
    return this.amount.isZero();
  }

  isNegative(): boolean {
    return this.amount.lessThan(0);
  }

  /** The amount to the paisa, as stored in the database and written to files: "118000.00". */
  toString(): string {
    const rounded = this.amount.toDecimalPlaces(2);
    return (rounded.isZero() ? rounded.abs() : rounded).toFixed(2);
  }

  /** The amount as people read it, with Indian digit grouping: "₹1,18,000.00". */
  format(): string {
    const text = this.toString();
    const sign = text.startsWith("-") ? "-" : "";
    const [rupees = "", paise = ""] = text.replace("-", "").split(".");
    // The last three digits form one group; every two digits before them form another.
    const grouped = rupees.replace(/\B(?=(\d{2})*\d{3}$)/g, ",");
    return `${sign}₹${grouped}.${paise}`;
  }
}
