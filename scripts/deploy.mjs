// Deploys nothing: says which commit would go live, and fails on purpose while a file `deploy-fails` is in the root.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();

function say(text) {
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
}

if (fs.existsSync("deploy-fails")) {
  say(`deploy: failed on purpose for ${commit}, as the file deploy-fails is there`);
  process.exitCode = 1;
} else {
  say(`deploy: ${commit} is live`);
}
