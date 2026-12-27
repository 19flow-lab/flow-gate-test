import assert from "node:assert/strict";
import test from "node:test";
import { fee } from "../src/payments/fee.js";

test("the fee is 2%, rounded up to a whole cent", () => {
  assert.deepEqual([fee(0), fee(100), fee(101)], [0, 2, 3]);
});
