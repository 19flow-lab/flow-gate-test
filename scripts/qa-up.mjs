import { spawn } from "node:child_process";
import "./qa-down.mjs";
import { health, ROOT, until, URL_BASE } from "./qa-lib.mjs";

const other = await health();
if (other) throw new Error(`${URL_BASE} is taken by ${other.root ?? "another program"}`);
spawn(process.execPath, ["src/server.js"], { cwd: ROOT, detached: true, stdio: "ignore" }).unref();
if (!(await until(async () => (await health())?.root === ROOT))) throw new Error("the app did not start");
