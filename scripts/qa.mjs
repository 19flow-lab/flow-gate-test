import { health, ROOT, URL_BASE } from "./qa-lib.mjs";

if ((await health())?.root !== ROOT) throw new Error("the app of this checkout is not running");
const answer = await (await fetch(`${URL_BASE}/total?duration=1h&duration=30m`)).text();
if (answer !== "Total: 1h 30m") throw new Error(`/total answered ${answer}`);
console.log("qa: ok");
