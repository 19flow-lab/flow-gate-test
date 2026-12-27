import { formatDuration, parseDuration } from "./duration.js";

/** Total seconds of a list of durations. Throws parseDuration's TypeError for text that is not one. */
export function sumDurations(texts) {
  return texts.reduce((seconds, text) => seconds + parseDuration(text), 0);
}

/** The total of a list of durations as text, such as "Total: 1h 30m". Throws as sumDurations does. */
export function describeTotal(texts) {
  return `Total: ${formatDuration(sumDurations(texts))}`;
}
