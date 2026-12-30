import { formatDuration, parseDuration } from "./duration.js";

/** Total seconds of a list of durations. Throws parseDuration's TypeError for a text it refuses, and a TypeError for a total over Number.MAX_SAFE_INTEGER. */
export function sumDurations(texts) {
  const total = texts.reduce((seconds, text) => seconds + parseDuration(text), 0);
  if (total > Number.MAX_SAFE_INTEGER) throw new TypeError(`Sum too large: ${JSON.stringify(texts)}`);
  return total;
}

/** Seconds of the longest duration in a list, 0 for an empty one. Throws as parseDuration does. */
export function longestDuration(texts) {
  return texts.reduce((longest, text) => Math.max(longest, parseDuration(text)), 0);
}

/** Seconds of the shortest duration in a list, 0 for an empty one. Throws as parseDuration does. */
export function shortestDuration(texts) {
  if (texts.length === 0) return 0;
  return texts.reduce((shortest, text) => Math.min(shortest, parseDuration(text)), Infinity);
}

/** Average seconds of a list of durations, rounded down, 0 for an empty one. Throws as sumDurations does. */
export function averageDuration(texts) {
  if (texts.length === 0) return 0;
  return Math.floor(sumDurations(texts) / texts.length);
}

/** How many durations a list holds. Throws as parseDuration does. */
export function countDurations(texts) {
  texts.forEach((text) => parseDuration(text));
  return texts.length;
}

/** The total of a list of durations as text, such as "Total: 1h 30m". Throws as sumDurations does. */
export function describeTotal(texts) {
  return `Total: ${formatDuration(sumDurations(texts))}`;
}
