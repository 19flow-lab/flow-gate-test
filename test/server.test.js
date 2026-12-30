import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createServer } from "../src/server.js";

async function start(t) {
  const server = createServer(process.cwd());
  t.after(() => server.close());
  await once(server.listen(0, "127.0.0.1"), "listening");
  return `http://127.0.0.1:${server.address().port}`;
}

async function get(base, path) {
  const response = await fetch(base + path);
  return [response.status, await response.text()];
}

test("formats seconds as a duration, zero included", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/format?s=5400"), [200, "1h 30m"]);
  assert.deepEqual(await get(base, "/format?s=0"), [200, "0s"]);
});

test("answers 400 for anything but a whole number of seconds from zero up", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/format"), [400, "Not a whole number of seconds: null"]);
  assert.deepEqual(await get(base, "/format?s="), [400, 'Not a whole number of seconds: ""']);
  assert.deepEqual(await get(base, "/format?s=-1"), [400, 'Not a whole number of seconds: "-1"']);
  assert.deepEqual(await get(base, "/format?s=1.5"), [400, 'Not a whole number of seconds: "1.5"']);
  assert.deepEqual(await get(base, "/format?s=abc"), [400, 'Not a whole number of seconds: "abc"']);
  assert.deepEqual(await get(base, "/format?s=1e3"), [400, 'Not a whole number of seconds: "1e3"']);
  assert.deepEqual(await get(base, "/format?s=9007199254740993"), [400, 'Not a whole number of seconds: "9007199254740993"']);
});

test("answers the shortest of the durations", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/shortest?d=1h&d=30m"), [200, "Shortest: 30m"]);
});

test("answers the shortest of no durations as zero", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/shortest"), [200, "Shortest: 0s"]);
});

test("answers 400 for a shortest of text that is not a duration", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/shortest?d=x"), [400, 'Not a duration: "x"']);
});

test("answers the longest of the durations", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/longest?d=45s&d=1h"), [200, "Longest: 1h"]);
});

test("answers the longest of no durations as zero", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/longest"), [200, "Longest: 0s"]);
});

test("answers 400 for a longest of text that is not a duration", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/longest?d=x"), [400, 'Not a duration: "x"']);
});

test("answers 404 on /total, gone in favour of /sum", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/total?duration=1h"), [404, "Not found"]);
});

test("answers a sum of no durations as zero", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/sum"), [200, "Total: 0s"]);
});

test("totals the durations on /sum", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/sum?d=1h&d=30m"), [200, "Total: 1h 30m"]);
});

test("ignores duration on /sum", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/sum?duration=1h"), [200, "Total: 0s"]);
  assert.deepEqual(await get(base, "/sum?d=30m&duration=1h"), [200, "Total: 30m"]);
});

test("answers 400 for a sum of text that is not a duration", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/sum?d=x"), [400, 'Not a duration: "x"']);
});

test("answers how many durations are given", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/count?d=1h&d=30m"), [200, "Count: 2"]);
});

test("answers a count of no durations as zero", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/count"), [200, "Count: 0"]);
});

test("answers 400 for a count of text that is not a duration", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/count?d=x"), [400, 'Not a duration: "x"']);
});

test("answers the average of the durations, rounded down", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/average?d=1h&d=30m"), [200, "Average: 45m"]);
  assert.deepEqual(await get(base, "/average?d=1s&d=2s"), [200, "Average: 1s"]);
});

test("answers the average of no durations as zero", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/average"), [200, "Average: 0s"]);
});

test("answers 400 for an average of text that is not a duration", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/average?d=x"), [400, 'Not a duration: "x"']);
});

test("answers 404 for a target that is not a URL, and keeps serving", { timeout: 5000 }, async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "//"), [404, "Not found"]);
  assert.deepEqual(await get(base, "//?d=1h"), [404, "Not found"]);
  assert.deepEqual(await get(base, "//:80"), [404, "Not found"]);
  assert.deepEqual(await get(base, "/sum?d=1h"), [200, "Total: 1h"]);
});

test("answers a sum at the largest accepted value", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/sum?d=9007199254740991s"), [200, "Total: 2501999792983h 36m 31s"]);
});

test("answers 400 for a duration that is too large, quoting it", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/sum?d=9007199254740993s"), [400, 'Duration too large: "9007199254740993s"']);
  for (const d of ["99999999999999999999h", `${"9".repeat(400)}s`]) {
    for (const path of ["/sum", "/average", "/longest", "/shortest", "/count"]) {
      assert.deepEqual(await get(base, `${path}?d=${d}`), [400, `Duration too large: "${d}"`]);
    }
  }
});

test("answers 400 for a sum that is too large, quoting the durations", async (t) => {
  const base = await start(t);
  const refused = [400, 'Sum too large: ["9007199254740991s","1s","1s"]'];
  assert.deepEqual(await get(base, "/sum?d=9007199254740991s&d=1s&d=1s"), refused);
  assert.deepEqual(await get(base, "/average?d=9007199254740991s&d=1s&d=1s"), refused);
});
