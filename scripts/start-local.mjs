// `start.bat` runs this: it installs the packages, brings the database up to date, fills a new one
// with sample data, starts the app and opens it in the browser. Every step is safe to run again and
// keeps the data.
import { spawn, spawnSync } from "node:child_process";
import { connect } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const NEXT_CLI = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
const PORT = Number(process.env.PORT || 3000);
const URL_TO_OPEN = `http://localhost:${PORT}`;
// How this script recognises its own app on the port. The name is set in `src/app/layout.tsx`, and
// `scripts/check.ps1` looks for it too: change all three together.
const APP_MARK = 'name="application-name" content="finance-tracker"';
// The first page is compiled when it is first asked for, which can be slow on an old laptop.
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
  const args = [NEXT_CLI, "dev", "--hostname", "localhost", "--port", String(PORT)];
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
