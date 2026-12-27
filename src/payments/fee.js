/** Example only: a change here waits for two people. The fee in cents, 2% rounded up. */
export function fee(cents) {
  return Math.ceil((cents * 2) / 100);
}
