// State code (2 digits), PAN (5 letters, 4 digits, 1 letter), entity number, the letter Z, check
// character.
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Checks the format only: a well-formed GSTIN may still not exist. */
export function isGstin(text: string): boolean {
  return GSTIN.test(text);
}
