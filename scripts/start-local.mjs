// `start.bat` runs this: it installs the packages, brings the database up to date, fills a new one
// with sample data, builds the app, starts it and opens it in the browser. Every step is safe to run
// again and keeps the data. The build makes every page open fast, and is skipped when the code hasn't
// changed since the last one. Code changes only show after a restart: `pnpm dev` shows them live.
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const NEXT_CLI = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
// Everything the build is made from. Add a file or folder here if the build starts to depend on it.
const BUILD_INPUTS = [
  "src",
  "public",
  "package.json",
  "pnpm-lock.yaml",
  "next.config.ts",
  "tsconfig.json",
  ".env",
  ".env.local",
  ".env.production",
  ".env.production.local",
];
const BUILD_ID_FILE = path.join(ROOT, ".next", "BUILD_ID");
// Says which code the last build was made from, and which build that was.
const BUILD_STAMP_FILE = path.join(ROOT, ".next", "start-local-build.json");
const PORT = Number(process.env.PORT || 3000);
const URL_TO_OPEN = `http://localhost:${PORT}`;
// How this script recognises its own app on the port. The name is set in `src/app/layout.tsx`, and
// `scripts/check.ps1` looks for it too: change all three together.
const APP_MARK = 'name="application-name" content="finance-tracker"';
// The app is already built, so this is only for a very slow laptop.
const READY_TIMEOUT_MS = 180_000;
const wantsBrowser = !process.argv.includes("--no-browser");

/** Something the person at this PC can act on. The message is shown as it is. */
class StartError extends Error {}

function step(title) {
  console.log(`\n== ${title}`);
}

/** Runs one setup command to the end, and stops here if it fails. */
function run(what, command) {
  const result = spawnSync(command, { cwd: ROOT, stdio: "inherit", shell: true });
  if (result.status !== 0) throw new StartError(`${what} failed. Read the message above.`);
}

/** The files at `input`, a path from the root. None when it doesn't exist. */
function filesAt(input) {
  const fullPath = path.join(ROOT, input);
  if (!existsSync(fullPath)) return [];
  if (!statSync(fullPath).isDirectory()) return [input];
  return readdirSync(fullPath).flatMap((name) => filesAt(`${input}/${name}`));
}

/** Changes whenever a file the build is made from is edited, added, renamed or deleted. */
function hashBuildInputs() {
  const hash = createHash("sha256");
  for (const file of BUILD_INPUTS.flatMap(filesAt).sort()) {
    const content = readFileSync(path.join(ROOT, file));
    hash.update(`${file}\0${content.length}\0`).update(content);
  }
  return hash.digest("hex");
}

/** The build ID is part of the stamp, so a build made by `pnpm build` is never mistaken for ours. */
function stampFor(inputsHash) {
  return JSON.stringify({ inputsHash, buildId: readFileSync(BUILD_ID_FILE, "utf8") });
}

function isBuildCurrent(inputsHash) {
  try {
    return readFileSync(BUILD_STAMP_FILE, "utf8") === stampFor(inputsHash);
  } catch {
    return false;
  }
}

/** Builds the app, unless the last build was made from the same code. */
function buildIfChanged() {
  // Taken before the build, so an edit made while it runs leads to a new build next time.
  const inputsHash = hashBuildInputs();
  if (isBuildCurrent(inputsHash)) {
    console.log("The code hasn't changed since the last build, so that one is used.");
    return;
  }
  // A build that fails halfway must not look finished.
  rmSync(BUILD_STAMP_FILE, { force: true });
  run("Building the app", "pnpm build");
  writeFileSync(BUILD_STAMP_FILE, stampFor(inputsHash));
}

async function isAppAnswering() {
  try {
    const response = await fetch(URL_TO_OPEN, { signal: AbortSignal.timeout(10_000) });
    return response.ok && (await response.text()).includes(APP_MARK);
  } catch {
    return false;
  }
}

function isAccepting(host) {
  return new Promise((resolve) => {
    const socket = connect({ host, port: PORT, timeout: 1_000 });
    const finish = (isOpen) => {
      socket.destroy();
      resolve(isOpen);
    };
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
  });
}

function openBrowser() {
  if (!wantsBrowser) return;
  spawn("cmd.exe", ["/d", "/c", "start", '""', URL_TO_OPEN], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
    windowsVerbatimArguments: true,
  }).unref();
}

/** Starts the app and returns a promise that settles when the app stops. */
function startApp() {
  // Only this PC can open the app, so Windows Firewall has nothing to ask about.
  const args = [NEXT_CLI, "start", "--hostname", "localhost", "--port", String(PORT)];
  const app = spawn(process.execPath, args, { cwd: ROOT, stdio: "inherit" });
  let isStopping = false;
  // Ctrl+C reaches the app too: wait for it to stop instead of leaving it behind.
  process.on("SIGINT", () => {
    isStopping = true;
  });
  return new Promise((resolve, reject) => {
    app.once("error", (error) => reject(new StartError(`The app didn't start: ${error.message}`)));
    app.once("exit", (code) => {
      if (isStopping || code === 0) resolve();
      else reject(new StartError("The app stopped. Read the message above."));
    });
  });
}

/** Waits for the first page, then opens it in the browser. Gives up when `hasStopped()`. */
async function openWhenReady(hasStopped) {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (!(await isAppAnswering())) {
    if (hasStopped()) return;
    if (Date.now() > deadline) {
      console.log(`\nThe app is slow to start. Try ${URL_TO_OPEN} in your browser in a minute.`);
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  console.log(`\nThe app is running at ${URL_TO_OPEN}`);
  console.log("Keep this window open while you use it. Close it to stop the app.");
  openBrowser();
}

async function main() {
  if ((await isAccepting("127.0.0.1")) || (await isAccepting("::1"))) {
    if (!(await isAppAnswering())) {
      throw new StartError(
        `Another program is using port ${PORT}. Close it, then run start.bat again.`,
      );
    }
    console.log(`The app is already running at ${URL_TO_OPEN}.`);
    openBrowser();
    return;
  }

  step("Installing packages (the first time takes a few minutes)");
  run("Installing packages", "pnpm install --frozen-lockfile");

  step("Preparing the database");
  run("Preparing the database", "pnpm db:migrate");
  run("Adding the sample data", "pnpm db:seed");

  step("Building the app (this can take a few minutes when the code has changed)");
  buildIfChanged();

  step("Starting the app");
  let isStopped = false;
  const stopped = startApp().finally(() => {
    isStopped = true;
  });
  await Promise.all([stopped, openWhenReady(() => isStopped)]);
}

// No process.exit() here: right after a fetch it can crash Node on Windows. Let Node end by itself.
try {
  await main();
} catch (error) {
  console.error(`\n${error instanceof StartError ? error.message : error.stack}`);
  process.exitCode = 1;
}
