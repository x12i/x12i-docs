#!/usr/bin/env node
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const web = join(root, "dist", "web");
const bin = join(
  root,
  "..",
  "x12i-docify",
  "packages",
  "docify-web",
  "bin",
  "docify-web.mjs",
);
const port = process.env.PORT || "4173";

const child = spawn(process.execPath, [bin, "serve", web, "--port", port], {
  stdio: "inherit",
});
child.on("exit", (code) => process.exit(code ?? 0));
