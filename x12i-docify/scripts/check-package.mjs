#!/usr/bin/env node
/** Thin wrapper — package completeness check lives in @x12i/docify-export. */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkPackageCompleteness } from "../packages/docify-export/dist/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const report = checkPackageCompleteness(join(root, "dist", "bundle"));
if (!report.ok) {
  console.error(
    "check-package failed:\n" + report.missing.map((m) => `  - ${m}`).join("\n"),
  );
  process.exit(1);
}
console.log("check-package OK");
