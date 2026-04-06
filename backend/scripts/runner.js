// runner.js
import { spawn } from "child_process";

const mode = process.argv[2]; // first-run | restart | change

const flows = {
  "first-run": ["migrate", "reset", "local-db", "start"],
  "dev-run": ["migrate", "reset", "local-db", "dev"],
  "restart": ["update", "start"],
  "change": ["update", "local-db", "start"],
};

if (!flows[mode]) {
  console.error(`
Usage:
  node runner.js first-run
  node runner.js dev-run
  node runner.js restart
  node runner.js change
`);
  process.exit(1);
}

const MAX_RETRIES = 7;
const BASE_DELAY_MS = 10;
let shuttingDown = false;

function wait(ms) {
  return new Promise((res) => setTimeout(res, ms))
}

async function runScript(scriptName) {
  return new Promise((resolve, reject) => {
    console.log(`\n▶ Running: npm run ${scriptName}\n`);

    const child = spawn("npm", ["run", scriptName], {
      stdio: "inherit",
      shell: true, // important for Windows compatibility
    });

    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Script "${scriptName}" failed with code ${code}`));
      } else {
        resolve();
      }
    });
  });
}

async function runWithRetry(scriptName, depth = 0) {
  if (shuttingDown) return;

  try {
    await runScript(scriptName);
  } catch (err) {
    if (depth < MAX_RETRIES) {
      throw err;
    }

    const delay = Math.pow(2, depth) * BASE_DELAY_MS;

    console.warn(`Attempt ${depth} for "${scriptName}" failed. Retrying in ${delay}ms...`);
    await wait(delay);
    return runWithRetry(scriptName, depth + 1);
  }
}

function shutdown(signal) {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log(`\n${signal} received. Gracefully shutting down...`);
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

(async () => {
  try {
    for (const script of flows[mode]) {
      await runWithRetry(script);
    }
    console.log("\n✅ All commands completed successfully.");
  } catch (err) {
    console.error("\n❌ Process stopped:", err.message);
    process.exit(1);
  }
})();
