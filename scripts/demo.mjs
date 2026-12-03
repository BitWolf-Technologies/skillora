import { MongoMemoryReplSet } from "mongodb-memory-server";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
const root = path.resolve(import.meta.dirname, "..");
const demoDir = path.join(root, ".demo");
fs.mkdirSync(path.join(demoDir, "mongo-data-v1"), { recursive: true });
const cached = path.join(
  os.homedir(),
  ".cache",
  "mongodb-binaries",
  "mongod.exe",
);
const binary =
  process.env.MONGOMS_SYSTEM_BINARY ||
  (fs.existsSync(cached) ? cached : undefined);
const repl = await MongoMemoryReplSet.create({
  binary: { version: "7.0.24", ...(binary ? { systemBinary: binary } : {}) },
  replSet: { count: 1, name: "skillora-local", storageEngine: "wiredTiger" },
  instanceOpts: [
    {
      port: Number(process.env.MONGO_PORT || 27029),
      dbPath: path.join(demoDir, "mongo-data-v1"),
    },
  ],
});
const uri = repl.getUri("skillora");
fs.writeFileSync(path.join(demoDir, "mongo-uri"), uri);
const webPort = process.env.WEB_PORT || "3200";
const apiPort = process.env.PORT || "4200";
const env = {
  ...process.env,
  PORT: apiPort,
  WEB_ORIGIN: `http://localhost:${webPort},http://localhost:3300,http://localhost:3310`,
  API_URL: `http://127.0.0.1:${apiPort}`,
  MONGODB_URI: uri,
};
const run = (args) =>
  spawn(process.execPath, args, {
    cwd: root,
    env,
    stdio: "inherit",
    windowsHide: true,
    detached: process.platform !== "win32" && !process.env.CI,
  });
const prod = process.argv.includes("--production");
const migrate = run(
  prod
    ? ["apps/api/dist/scripts/migrate.js"]
    : ["node_modules/tsx/dist/cli.mjs", "apps/api/src/scripts/migrate.ts"],
);
const code = await new Promise((resolve) => migrate.on("exit", resolve));
if (code !== 0) {
  await repl.stop();
  process.exit(Number(code) || 1);
}
const api = run(
  prod
    ? ["apps/api/dist/server.js"]
    : ["node_modules/tsx/dist/cli.mjs", "watch", "apps/api/src/server.ts"],
);
const web = run([
  "node_modules/next/dist/bin/next",
  prod ? "start" : "dev",
  "apps/web",
  "--hostname",
  "0.0.0.0",
  "--port",
  webPort,
]);
fs.writeFileSync(
  path.join(demoDir, "pids.json"),
  JSON.stringify({ launcher: process.pid, api: api.pid, web: web.pid }),
);
console.log(
  `\nSkillora browser demo: http://localhost:${webPort}\nMongoDB data persists in .demo/mongo-data-v1. Press Ctrl+C to stop.\n`,
);
let stopping = false;
function terminate(child) {
  if (!child.pid) return;
  if (process.platform === "win32")
    spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
    });
  else
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      child.kill();
    }
}
async function stop() {
  if (stopping) return;
  stopping = true;
  terminate(api);
  terminate(web);
  await repl.stop();
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
api.on("exit", () => void stop());
web.on("exit", () => void stop());
