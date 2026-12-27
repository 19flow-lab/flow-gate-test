import { health, ROOT, until } from "./qa-lib.mjs";

const app = await health();
if (app?.root === ROOT) {
  process.kill(app.pid);
  if (!(await until(async () => (await health()) === null))) throw new Error("the app did not stop");
}
