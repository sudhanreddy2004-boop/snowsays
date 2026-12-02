const { spawn, spawnSync } = require("node:child_process");
const net = require("node:net");

const pgHome = [
  "C:\\Program Files\\PostgreSQL\\16",
  "C:\\Program Files\\PostgreSQL\\17",
].find((directory) => require("node:fs").existsSync(`${directory}\\bin\\pg_ctl.exe`));

const pgData = "D:\\Snowsays\\postgres-data";
const pgPort = 5432;

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port });
    socket.setTimeout(1000);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => resolve(false));
  });
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    cwd: __dirname.replace("\\scripts", ""),
    shell: process.platform === "win32",
    ...options,
  });

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`${command} exited with code ${result.status}`);
  }
}

async function waitForPort(port, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isPortOpen(port)) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Timed out waiting for port ${port}`);
}

async function main() {
  if (!(await isPortOpen(pgPort))) {
    if (!pgHome) throw new Error("PostgreSQL 16 or 17 was not found.");
    console.log("[START] Starting PostgreSQL...");
    run(`${pgHome}\\bin\\pg_ctl.exe`, ["start", "-D", pgData, "-w"]);
  }

  await waitForPort(pgPort);
  console.log("[START] Applying database migrations...");
  run("npm", ["run", "migrate"]);
  console.log("[START] Seeding database...");
  run("npm", ["run", "seed"]);

  console.log("[START] Starting backend and frontend...");
  const child = spawn("npm", ["run", "dev"], {
    cwd: __dirname.replace("\\scripts", ""),
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  child.once("error", (error) => {
    console.error("[START] Failed to start app:", error);
  });

  await Promise.race([
    waitForPort(3001).then(() => waitForPort(5173)),
    new Promise((resolve) => child.once("exit", resolve)),
  ]);

  spawn("cmd.exe", ["/c", "start", "", "http://127.0.0.1:5173"], {
    stdio: "ignore",
    detached: true,
  }).unref();

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => child.kill(signal));
  }

  child.once("exit", (code) => process.exit(code ?? 0));
}

main().catch((error) => {
  console.error("[START] Failed:", error.message);
  process.exit(1);
});
