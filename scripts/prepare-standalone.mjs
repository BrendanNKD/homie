import { cp, mkdir, rm } from "node:fs/promises";

await mkdir(".next/standalone/.next", { recursive: true });
await rm(".next/standalone/.next/static", { recursive: true, force: true });
await cp(".next/static", ".next/standalone/.next/static", { recursive: true });
await rm(".next/standalone/public", { recursive: true, force: true });
await cp("public", ".next/standalone/public", { recursive: true });
