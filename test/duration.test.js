import assert from "node:assert/strict";
import test from "node:test";
import { formatDuration, parseDuration } from "../src/duration.js";

test("adds hours, minutes and seconds", () => {
  assert.equal(parseDuration("1h 30m"), 5400);
  assert.equal(parseDuration("45s"), 45);
});

test("accepts parts with or without spaces, and zero", () => {
  assert.equal(parseDuration("1h30m"), 5400);
  assert.equal(parseDuration("0s"), 0);
});

test("rejects text that is not a duration, quoting it", () => {
  assert.throws(() => parseDuration("abc"), { name: "TypeError", message: 'Not a duration: "abc"' });
  assert.throws(() => parseDuration("1h xyz"), { name: "TypeError", message: 'Not a duration: "1h xyz"' });
  assert.throws(() => parseDuration("10"), { name: "TypeError", message: 'Not a duration: "10"' });
  assert.throws(() => parseDuration(""), { name: "TypeError", message: 'Not a duration: ""' });
  assert.throws(() => parseDuration("   "), { name: "TypeError", message: 'Not a duration: "   "' });
});

test("formats hours, minutes and seconds, leaving out zero parts", () => {
  assert.equal(formatDuration(5400), "1h 30m");
  assert.equal(formatDuration(45), "45s");
  assert.equal(formatDuration(3661), "1h 1m 1s");
  assert.equal(formatDuration(90000), "25h");
  assert.equal(formatDuration(0), "0s");
});

test("rejects anything but whole seconds from zero up, quoting it", () => {
  const rejects = (input, quoted) =>
    assert.throws(() => formatDuration(input), { name: "TypeError", message: `Not a whole number of seconds: ${quoted}` });
  rejects(-1, "-1");
  rejects(1.5, "1.5");
  rejects("45", '"45"');
  rejects(NaN, "NaN");
  rejects(Infinity, "Infinity");
  rejects(undefined, "undefined");
  rejects([], "[]");
  rejects({}, "{}");
  rejects(5n, "5");
});

test("refuses more than 2^53 - 1 seconds, quoting the text", () => {
  assert.equal(parseDuration("9007199254740991s"), 9007199254740991);
  assert.throws(() => parseDuration("9007199254740992s"), { name: "TypeError", message: 'Duration too large: "9007199254740992s"' });
  const huge = ["9007199254740993s", "99999999999999999999h", `${"9".repeat(400)}s`, "9007199254740991s 1s"];
  for (const text of huge) {
    assert.throws(() => parseDuration(text), { name: "TypeError", message: `Duration too large: "${text}"` });
  }
});
