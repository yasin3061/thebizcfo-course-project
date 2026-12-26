import { afterEach, expect, it, vi } from "vitest";
import { createFixedClock, createSystemClock } from "./clock";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("the system clock gives this computer's date, not the date in London", () => {
  vi.stubEnv("TZ", "Asia/Kolkata");
  // Half past midnight on 1 April in India is still the evening of 31 March in UTC.
  vi.useFakeTimers({ now: new Date("2026-03-31T19:00:00Z") });

  expect(createSystemClock().today()).toBe("2026-04-01");
});

it("the fixed clock always gives the day it was made with", () => {
  expect(createFixedClock("2026-01-15").today()).toBe("2026-01-15");
});
