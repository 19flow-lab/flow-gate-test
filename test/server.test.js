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

test("totals the durations given as duration", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/total?duration=1h&duration=30m"), [200, "Total: 1h 30m"]);
});

test("totals the durations given as d", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/total?d=1h&d=30m"), [200, "Total: 1h 30m"]);
});

test("totals the durations given under both names", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/total?duration=30m&d=1h"), [200, "Total: 1h 30m"]);
});

test("answers 400 for a total of text that is not a duration, reading d first", async (t) => {
  const base = await start(t);
  assert.deepEqual(await get(base, "/total?duration=x"), [400, 'Not a duration: "x"']);
  assert.deepEqual(await get(base, "/total?duration=y&d=x"), [400, 'Not a duration: "x"']);
});
