#!/usr/bin/env node
import { resolve } from "node:path";
import {
  statusReport,
  writeMissingPlaceholders,
  writeCaptureChecklist,
  captureShots,
  scanShotLists,
  assertPlaywrightHint,
} from "../dist/index.js";

const [cmd, ...rest] = process.argv.slice(2);

function usage() {
  console.log(`Usage:
  ebooks-shots status [contentRoot]          Shot coverage report
  ebooks-shots placeholders [contentRoot]    Write missing .PLACEHOLDER.md files
  ebooks-shots checklist [contentRoot] [-o path]
  ebooks-shots capture [contentRoot] [--dry-run] [--base-url URL] [--out dir]

contentRoot defaults to cwd. Part of @x12i/docify-screenshots (ebook platform).
`);
}

async function main() {
  if (!cmd || cmd === "help" || cmd === "--help") {
    usage();
    process.exit(cmd ? 0 : 1);
  }

  const rootArg = rest.find((a) => !a.startsWith("-")) || ".";
  const contentRoot = resolve(rootArg);

  if (cmd === "status") {
    const r = statusReport(contentRoot);
    console.log(`Screenshots in ${contentRoot}`);
    console.log(
      `  total=${r.total}  present=${r.present}  placeholder=${r.placeholder}  missing=${r.missing}`,
    );
    for (const [book, s] of Object.entries(r.byBook).sort()) {
      console.log(
        `  ${book}: ${s.present}/${s.total} present, ${s.placeholder} placeholder, ${s.missing} missing`,
      );
    }
    if (r.missing || r.placeholder) {
      console.log("\nOutstanding:");
      for (const e of r.entries.filter((x) => x.status !== "present")) {
        console.log(`  [${e.status}] ${e.bookId}/${e.file} — ${e.path}`);
      }
    }
    return;
  }

  if (cmd === "placeholders") {
    const written = writeMissingPlaceholders(contentRoot);
    console.log(`Wrote ${written.length} placeholder file(s)`);
    for (const p of written) console.log(`  ${p}`);
    return;
  }

  if (cmd === "checklist") {
    const oIdx = rest.indexOf("-o");
    const out =
      oIdx >= 0 ? resolve(rest[oIdx + 1]) : resolve(contentRoot, "screenshots-checklist.md");
    const entries = scanShotLists(contentRoot);
    writeCaptureChecklist(entries, out);
    console.log(`Wrote ${out}`);
    console.log(assertPlaywrightHint());
    return;
  }

  if (cmd === "capture") {
    const dryRun = rest.includes("--dry-run");
    const baseIdx = rest.indexOf("--base-url");
    const outIdx = rest.indexOf("--out");
    const baseUrl = baseIdx >= 0 ? rest[baseIdx + 1] : undefined;
    const outDir =
      outIdx >= 0
        ? resolve(rest[outIdx + 1])
        : resolve(contentRoot); // write into book screenshots via bookId/file
    const entries = scanShotLists(contentRoot).filter((e) => e.status !== "present");
    const result = await captureShots({
      outDir,
      entries,
      baseUrl,
      dryRun,
    });
    console.log(`captured=${result.captured.length} skipped=${result.skipped.length} failed=${result.failed.length}`);
    for (const c of result.captured) console.log(`  + ${c}`);
    for (const s of result.skipped) console.log(`  · ${s}`);
    for (const f of result.failed) console.log(`  ! ${f.file}: ${f.error}`);
    console.log(assertPlaywrightHint());
    return;
  }

  usage();
  process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
