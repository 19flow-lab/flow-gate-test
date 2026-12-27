# flow-gate-test

A throwaway repo for trying a merge gate on real GitHub. `src/duration.js` and `src/total.js` are the code, `src/server.js` serves them over HTTP, and `test/` has the tests. Run `npm test`. No dependencies.

`migrations/` and `src/payments/` hold nothing real: a change there only has to wait for people.

## QA

`node scripts/qa-up.mjs` starts the app on http://127.0.0.1:4173, `node scripts/qa.mjs` checks it, `node scripts/qa-down.mjs` stops it. `GET /total?duration=1h&duration=30m` answers `Total: 1h 30m`. No users and no test data.
