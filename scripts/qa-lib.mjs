import fs from "node:fs";

export const ROOT = fs.realpathSync(process.cwd());
export const URL_BASE = "http://127.0.0.1:4173";

/** What answers on the QA port: null when nothing does, `{}` when it is another program. */
export async function health() {
  let response;
  try {
    response = await fetch(`${URL_BASE}/health`, { signal: AbortSignal.timeout(1000) });
  } catch {
    return null;
  }
  return response.json().catch(() => ({}));
}

/** Runs `done` until it is true, for at most 5 seconds. */
export async function until(done) {
  for (let i = 0; i < 50; i += 1) {
    if (await done()) return true;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return false;
}
