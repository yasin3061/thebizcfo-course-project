import { describe, expect, it } from "vitest";
import { Money } from "./money";

describe("Money", () => {
  it("adds amounts exactly", () => {
    expect(Money.of("0.10").add(Money.of("0.20")).toString()).toBe("0.30");
  });

  it("subtracts amounts, going below zero when needed", () => {
    expect(Money.of("100.00").subtract(Money.of("99.90")).toString()).toBe("0.10");
    expect(Money.of("1.00").subtract(Money.of("2.50")).toString()).toBe("-1.50");
  });

  it("multiplies by a quantity or a rate", () => {
    expect(Money.of("49.99").multiply("3").toString()).toBe("149.97");
    expect(Money.of("1000.00").multiply("0.09").toString()).toBe("90.00");
  });

  it("rounds half a paisa up", () => {
    expect(Money.of("0.50").multiply("0.09").round().toString()).toBe("0.05");
    expect(Money.of("1.00").multiply("1.005").round().toString()).toBe("1.01");
    expect(Money.of("1.00").multiply("1.0049").round().toString()).toBe("1.00");
  });

  it("rounds half a paisa away from zero for negative amounts", () => {
    expect(Money.of("-0.50").multiply("0.09").round().toString()).toBe("-0.05");
  });

  it("keeps the exact amount until it is rounded", () => {
    const tax = Money.of("0.50").multiply("0.09");
    expect(tax.add(tax).toString()).toBe("0.09");
    expect(tax.round().add(tax.round()).toString()).toBe("0.10");
  });

  it.each([
    ["0", "₹0.00"],
    ["999.5", "₹999.50"],
    ["1000", "₹1,000.00"],
    ["99999.99", "₹99,999.99"],
    ["118000", "₹1,18,000.00"],
    ["12345678.90", "₹1,23,45,678.90"],
    ["-118000", "-₹1,18,000.00"],
    ["-0.001", "₹0.00"],
  ])("formats %s with Indian digit grouping as %s", (amount, formatted) => {
    expect(Money.of(amount).format()).toBe(formatted);
  });

  it.each(["", "abc", "1,000", "1e5", "0x10", "NaN", "Infinity"])("refuses %j", (text) => {
    expect(() => Money.of(text)).toThrow("is not an amount of money");
  });

  it("refuses a factor that is not a plain number", () => {
    expect(() => Money.of("1.00").multiply("NaN")).toThrow("is not a number");
  });
});
