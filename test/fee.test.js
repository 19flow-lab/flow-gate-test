import assert from "node:assert/strict";
import test from "node:test";
import { fee } from "../src/payments/fee.js";

test("the fee is 2%, rounded up to a whole cent", () => {
  assert.deepEqual([fee(0), fee(100), fee(101)], [0, 2, 3]);
});

test("rejects anything but whole cents from zero up, quoting it", () => {
  const rejects = (input, quoted) =>
    assert.throws(() => fee(input), { name: "TypeError", message: `Not a whole number of cents: ${quoted}` });
  rejects(-1, "-1");
  rejects(1.5, "1.5");
  rejects("100", '"100"');
  rejects(NaN, "NaN");
});
