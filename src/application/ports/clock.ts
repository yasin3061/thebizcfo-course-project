/** Where the app gets today's date, so that tests can fix it. */
export interface Clock {
  /** Today's date as `YYYY-MM-DD`. */
  today(): string;
}
