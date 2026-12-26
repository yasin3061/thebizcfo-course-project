import { describe, expect, it } from "vitest";
import { calculateLine, calculateTotals, type LineInput } from "./gst";

const line = (quantity: string, unitPrice: string, discountPercent: string, gstRate: string) =>
  ({ quantity, unitPrice, discountPercent, gstRate }) as LineInput;

/** The line's amounts in the order the maths happens. */
function amounts(input: LineInput): string {
  const { gross, discount, taxable, cgst, sgst, total } = calculateLine(input);
  return [gross, discount, taxable, cgst, sgst, total].join(" ");
}

describe("the maths on one line", () => {
  // Each result: gross, discount, taxable, CGST, SGST, total. Worked out by hand.
  it.each([
    [
      "a plain line",
      line("1", "10000", "0", "18"),
      "10000.00 0.00 10000.00 900.00 900.00 11800.00",
    ],
    ["a discounted line", line("3", "33.33", "10", "18"), "99.99 10.00 89.99 8.10 8.10 106.19"],
    [
      "half a paisa of tax, rounded up",
      line("1", "0.50", "0", "18"),
      "0.50 0.00 0.50 0.05 0.05 0.60",
    ],
    [
      "half a paisa of discount, rounded up",
      line("1", "0.90", "5", "0"),
      "0.90 0.05 0.85 0.00 0.00 0.85",
    ],
    [
      "CGST and SGST each rounded on their own",
      line("1", "10.10", "0", "5"),
      "10.10 0.00 10.10 0.25 0.25 10.60",
    ],
    ["no GST", line("2", "250", "0", "0"), "500.00 0.00 500.00 0.00 0.00 500.00"],
    ["5% GST", line("1", "100", "0", "5"), "100.00 0.00 100.00 2.50 2.50 106.00"],
    ["12% GST", line("1", "100", "0", "12"), "100.00 0.00 100.00 6.00 6.00 112.00"],
    ["28% GST", line("1", "100", "0", "28"), "100.00 0.00 100.00 14.00 14.00 128.00"],
    ["a part quantity", line("1.5", "33.33", "0", "18"), "50.00 0.00 50.00 4.50 4.50 59.00"],
    ["a part discount", line("1", "200", "12.5", "18"), "200.00 25.00 175.00 15.75 15.75 206.50"],
  ])("%s", (_name, input, expected) => {
    expect(amounts(input)).toBe(expected);
  });

  it("never leaves part of a paisa in the taxable value", () => {
    // 49.995 becomes 50.00, so ten of these come to 500.00 and not 499.95.
    const { taxable } = calculateLine(line("1.5", "33.33", "0", "0"));
    expect(taxable.multiply("10").toString()).toBe("500.00");
  });
});

describe("invoice totals", () => {
  it("adds up the rounded line values", () => {
    const small = line("1", "0.50", "0", "18");

    const totals = calculateTotals([small, small, line("3", "33.33", "10", "18")]);

    // Tax on the 1.00 of small lines would be 0.09 in one go; line by line it is 0.05 + 0.05.
    expect(totals.subtotal.toString()).toBe("90.99");
    expect(totals.cgst.toString()).toBe("8.20");
    expect(totals.sgst.toString()).toBe("8.20");
    expect(totals.total.toString()).toBe("107.39");
  });

  it("come to nothing without lines", () => {
    expect(calculateTotals([]).total.toString()).toBe("0.00");
  });
});
