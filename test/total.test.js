import assert from "node:assert/strict";
import test from "node:test";
import { averageDuration, countDurations, describeTotal, longestDuration, shortestDuration, sumDurations } from "../src/total.js";

test("adds up several, one and no durations in seconds", () => {
  assert.equal(sumDurations(["1h 30m", "45s"]), 5445);
  assert.equal(sumDurations(["45s"]), 45);
  assert.equal(sumDurations([]), 0);
});

test("passes on the error for text that is not a duration", () => {
  assert.throws(() => sumDurations(["1h", "soon"]), { name: "TypeError", message: 'Not a duration: "soon"' });
});

test("finds the longest duration in seconds, 0 for none", () => {
  assert.equal(longestDuration(["45s", "1h 30m"]), 5400);
  assert.equal(longestDuration(["1h 30m", "45s"]), 5400);
  assert.equal(longestDuration([]), 0);
});

test("longestDuration passes on the error for text that is not a duration", () => {
  assert.throws(() => longestDuration(["1h", "soon"]), { name: "TypeError", message: 'Not a duration: "soon"' });
});

test("finds the shortest duration in seconds, 0 for none", () => {
  assert.equal(shortestDuration(["1h", "30m"]), 1800);
  assert.equal(shortestDuration(["30m", "1h"]), 1800);
  assert.equal(shortestDuration([]), 0);
});

test("counts a zero duration as the shortest", () => {
  assert.equal(shortestDuration(["0s", "1h"]), 0);
});

test("shortestDuration passes on the error for text that is not a duration", () => {
  assert.throws(() => shortestDuration(["1h", "soon"]), { name: "TypeError", message: 'Not a duration: "soon"' });
});

test("describes the total as text, the empty list included", () => {
  assert.equal(describeTotal(["1h 30m", "45s"]), "Total: 1h 30m 45s");
  assert.equal(describeTotal([]), "Total: 0s");
});

test("describeTotal passes on the error for text that is not a duration", () => {
  assert.throws(() => describeTotal(["1h", "soon"]), { name: "TypeError", message: 'Not a duration: "soon"' });
});

test("counts the durations, equal and zero ones included, 0 for none", () => {
  assert.equal(countDurations(["1h", "30m"]), 2);
  assert.equal(countDurations(["1h", "1h"]), 2);
  assert.equal(countDurations(["0s"]), 1);
  assert.equal(countDurations([]), 0);
});

test("countDurations passes on the error for text that is not a duration", () => {
  assert.throws(() => countDurations(["1h", "soon"]), { name: "TypeError", message: 'Not a duration: "soon"' });
});

test("averages the durations in seconds, rounded down, 0 for none", () => {
  assert.equal(averageDuration(["1h", "30m"]), 2700);
  assert.equal(averageDuration(["1s", "2s"]), 1);
  assert.equal(averageDuration([]), 0);
});

test("averageDuration passes on the error for text that is not a duration", () => {
  assert.throws(() => averageDuration(["1h", "soon"]), { name: "TypeError", message: 'Not a duration: "soon"' });
});

test("refuses a sum over 2^53 - 1 seconds, quoting the durations", () => {
  assert.equal(sumDurations(["9007199254740990s", "1s"]), 9007199254740991);
  assert.throws(() => sumDurations(["9007199254740991s", "1s", "1s"]), {
    name: "TypeError",
    message: 'Sum too large: ["9007199254740991s","1s","1s"]',
  });
});

test("names text that is not a duration before a sum that is too large", () => {
  assert.throws(() => sumDurations(["9007199254740991s", "1s", "soon"]), { name: "TypeError", message: 'Not a duration: "soon"' });
});

test("averageDuration passes on the error for a sum that is too large", () => {
  assert.throws(() => averageDuration(["9007199254740991s", "1s"]), {
    name: "TypeError",
    message: 'Sum too large: ["9007199254740991s","1s"]',
  });
});

test("counts, and compares, durations whose sum would be too large", () => {
  const texts = ["9007199254740991s", "9007199254740991s"];
  assert.equal(countDurations(texts), 2);
  assert.equal(longestDuration(texts), 9007199254740991);
  assert.equal(shortestDuration(texts), 9007199254740991);
});
