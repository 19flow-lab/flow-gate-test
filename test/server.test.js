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
