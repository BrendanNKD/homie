import { spawnSync, spawn } from "node:child_process";

process.loadEnvFile?.(".env.e2e.local");
const migration = spawnSync(process.execPath, ["scripts/migrate.mjs"], { env: process.env, stdio: "inherit" });
if (migration.status !== 0) process.exit(migration.status ?? 1);

const app = spawn(process.execPath, [".next/standalone/server.js"], {
  env: { ...process.env, PORT: "3100", HOSTNAME: "127.0.0.1" },
  stdio: "inherit",
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => app.kill(signal));
app.on("exit", (code) => process.exit(code ?? 0));
