/**
 * `docify product-site derive` orchestration (FR-21).
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { splitFrontMatter } from "@x12i/docify-core";
import { effectiveCopyStatus } from "../copy/lifecycle.js";
import { serializeFrontMatterFile } from "../copy/frontmatter.js";
import { backupContentVersion } from "../copy/versions.js";
import { deriveAllRecords, type DerivedRecord } from "./mappers.js";
import { loadDeriveSources } from "./sources.js";

export type DeriveOptions = {
  root: string;
  dryRun?: boolean;
  force?: boolean;
  only?: string[];
  id?: string;
  derivedBy?: string;
};

export type DeriveFileResult = {
  id: string;
  kind: string;
  path: string;
  action: "created" | "updated" | "skipped" | "sidecar" | "would-write";
  backup?: string | null;
  copyStatus?: string;
};

export type DeriveResult = {
  ok: boolean;
  siteRoot: string;
  files: DeriveFileResult[];
  error?: string;
};

function readCopyStatus(filePath: string): string {
  if (!existsSync(filePath)) return "missing";
  const { data } = splitFrontMatter(readFileSync(filePath, "utf8"));
  return effectiveCopyStatus(data as { copyStatus?: never });
}

function writeRecord(
  siteRoot: string,
  rec: DerivedRecord,
  opts: DeriveOptions,
): DeriveFileResult {
  const abs = join(siteRoot, rec.fileRelative);
  const status = readCopyStatus(abs);
  const base: DeriveFileResult = {
    id: rec.id,
    kind: rec.kind,
    path: abs,
    action: "skipped",
    copyStatus: String(rec.data.copyStatus ?? "derived"),
  };

  if (status === "approved" && !opts.force) {
    return { ...base, action: "skipped" };
  }

  const content = serializeFrontMatterFile(rec.data, rec.body);

  if (status === "approved" && opts.force) {
    const backup = opts.dryRun ? null : backupContentVersion(abs);
    const sidecar = abs.replace(/\.md$/, ".derived.md");
    if (opts.dryRun) {
      return { ...base, action: "would-write", backup };
    }
    mkdirSync(dirname(sidecar), { recursive: true });
    writeFileSync(sidecar, content, "utf8");
    return { ...base, action: "sidecar", backup, path: sidecar };
  }

  let backup: string | null = null;
  if (existsSync(abs) && status !== "placeholder" && status !== "missing") {
    if (!opts.dryRun) backup = backupContentVersion(abs);
  }

  if (opts.dryRun) {
    return {
      ...base,
      action: "would-write",
      backup,
    };
  }

  mkdirSync(dirname(abs), { recursive: true });
  const existed = existsSync(abs);
  writeFileSync(abs, content, "utf8");
  return {
    ...base,
    action: existed ? "updated" : "created",
    backup,
  };
}

export function deriveProductSiteCopy(opts: DeriveOptions): DeriveResult {
  const derivedBy =
    opts.derivedBy ??
    `docify@${process.env.DOCIFY_VERSION ?? "1.4.0"}`;
  const src = loadDeriveSources(opts.root);
  const only = opts.only?.length
    ? new Set(opts.only.map((s) => s.trim().toLowerCase()))
    : undefined;

  let records = deriveAllRecords(src, derivedBy, only);
  if (opts.id) {
    records = records.filter((r) => r.id === opts.id);
  }

  if (records.length === 0) {
    return {
      ok: false,
      siteRoot: src.siteRoot,
      files: [],
      error:
        "zero records could be derived — missing or unindexed docs library (need knowledge, books, README, or package.json description)",
    };
  }

  const files = records.map((r) => writeRecord(src.siteRoot, r, opts));
  return { ok: true, siteRoot: src.siteRoot, files };
}
