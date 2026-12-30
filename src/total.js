import { formatDuration, parseDuration } from "./duration.js";

/** Total seconds of a list of durations. Throws parseDuration's TypeError for text that is not one. */
export function sumDurations(texts) {
  return texts.reduce((seconds, text) => seconds + parseDuration(text), 0);
}

/** Seconds of the longest duration in a list, 0 for an empty one. Throws as sumDurations does. */
export function longestDuration(texts) {
  return texts.reduce((longest, text) => Math.max(longest, parseDuration(text)), 0);
}

/** Seconds of the shortest duration in a list, 0 for an empty one. Throws as sumDurations does. */
export function shortestDuration(texts) {
  if (texts.length === 0) return 0;
  return texts.reduce((shortest, text) => Math.min(shortest, parseDuration(text)), Infinity);
}

/** Average seconds of a list of durations, rounded down, 0 for an empty one. Throws as sumDurations does. */
export function averageDuration(texts) {
  if (texts.length === 0) return 0;
  return Math.floor(sumDurations(texts) / texts.length);
}

/** Median seconds of a list of durations, rounded down, 0 for an empty one. Throws as sumDurations does. */
export function medianDuration(texts) {
  if (texts.length === 0) return 0;
  const seconds = texts.map((text) => parseDuration(text)).sort((a, b) => a - b);
  const middle = Math.floor(seconds.length / 2);
  if (seconds.length % 2 === 1) return seconds[middle];
  return Math.floor((seconds[middle - 1] + seconds[middle]) / 2);
}

/** How many durations a list holds. Throws as sumDurations does. */
export function countDurations(texts) {
  texts.forEach((text) => parseDuration(text));
  return texts.length;
}

/** The total of a list of durations as text, such as "Total: 1h 30m". Throws as sumDurations does. */
export function describeTotal(texts) {
  return `Total: ${formatDuration(sumDurations(texts))}`;
}
