const UNITS = { h: 3600, m: 60, s: 1 };
const DURATION = /^\s*(?:\d+[hms]\s*)+$/;

/** Seconds in a duration such as "1h 30m". Throws a TypeError for any other text, and for more than Number.MAX_SAFE_INTEGER seconds. */
export function parseDuration(text) {
  if (!DURATION.test(text)) throw new TypeError(`Not a duration: ${JSON.stringify(text)}`);
  let seconds = 0;
  for (const [, amount, unit] of text.matchAll(/(\d+)([hms])/g)) seconds += Number(amount) * UNITS[unit];
  if (seconds > Number.MAX_SAFE_INTEGER) throw new TypeError(`Duration too large: ${JSON.stringify(text)}`);
  return seconds;
}

/** Text such as "1h 30m" for whole seconds from zero up. */
export function formatDuration(seconds) {
  if (!Number.isSafeInteger(seconds) || seconds < 0) {
    // JSON.stringify would quote NaN as null and cannot take a BigInt.
    const asText = typeof seconds === "number" || typeof seconds === "bigint";
    const quoted = (asText ? undefined : JSON.stringify(seconds)) ?? String(seconds);
    throw new TypeError(`Not a whole number of seconds: ${quoted}`);
  }
  const parts = [];
  for (const [unit, size] of Object.entries(UNITS)) {
    const count = Math.floor(seconds / size);
    if (count > 0) parts.push(`${count}${unit}`);
    seconds %= size;
  }
  return parts.join(" ") || "0s";
}
