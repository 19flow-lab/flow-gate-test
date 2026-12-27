import assert from "node:assert/strict";
import test from "node:test";
import { describeTotal, longestDuration, shortestDuration, sumDurations } from "../src/total.js";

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
