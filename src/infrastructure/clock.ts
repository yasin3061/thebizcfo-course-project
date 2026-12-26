import type { Clock } from "@/application/ports/clock";

/** Today, by this computer's own date and time zone. */
export function createSystemClock(): Clock {
  return {
    today() {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      return `${now.getFullYear()}-${month}-${day}`;
    },
  };
}

/** Always the same day, for tests. */
export function createFixedClock(today: string): Clock {
  return { today: () => today };
}
