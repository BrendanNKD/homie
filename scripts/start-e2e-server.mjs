import { rm } from "node:fs/promises";
import { spawn } from "node:child_process";

await rm(".pglite-e2e", { recursive: true, force: true });
const cli = "node_modules/@electric-sql/pglite-socket/dist/scripts/server.js";
const server = spawn(process.execPath, [
  cli,
  "--db=.pglite-e2e",
  "--port=55433",
  "--host=127.0.0.1",
  "--max-connections=10",
  "--run=node scripts/e2e-app.mjs",
  "--include-database-url",
], { stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill(signal));
server.on("exit", (code) => process.exit(code ?? 0));
