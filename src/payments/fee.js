/**
 * Example only: a change here waits for two people. The fee in cents, 2% rounded up.
 * Throws a TypeError for anything but whole cents from zero up.
 */
export function fee(cents) {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    // JSON.stringify would quote NaN as null and cannot take a BigInt.
    const asText = typeof cents === "number" || typeof cents === "bigint";
    const quoted = (asText ? undefined : JSON.stringify(cents)) ?? String(cents);
    throw new TypeError(`Not a whole number of cents: ${quoted}`);
  }
  return Math.ceil((cents * 2) / 100);
}
