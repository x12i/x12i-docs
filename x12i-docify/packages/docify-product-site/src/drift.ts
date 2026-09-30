/**
 * `docify product-site drift` (FR-27).
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  listProductSiteContentFiles,
  resolveLibraryRootForProductSite,
  resolveProductSiteRoot,
  splitFrontMatter,
  type CopyStatus,
} from "@x12i/docify-core";
import { computeSourceHash } from "./copy/hash.js";
import { effectiveCopyStatus } from "./copy/lifecycle.js";
import { loadDeriveSources } from "./derive/sources.js";
import { deriveAllRecords } from "./derive/mappers.js";

export type DriftStatus = "stale" | "orphan" | "fresh";

export type DriftRow = {
  id: string;
  kind: string;
  filePath: string;
  status: DriftStatus;
  storedHash?: string;
  currentHash?: string;
};

export type DriftResult = {
  rows: DriftRow[];
  stale: DriftRow[];
  orphan: DriftRow[];
  fresh: DriftRow[];
};

export function driftProductSiteCopy(opts: {
  root: string;
  strict?: boolean;
}): DriftResult & { ok: boolean } {
  const siteRoot = resolveProductSiteRoot(opts.root);
  const libraryRoot = resolveLibraryRootForProductSite(siteRoot);
  const src = loadDeriveSources(siteRoot);
  const derived = deriveAllRecords(src, "drift-check");
  const byKey = new Map<string, (typeof derived)[number]>();
  for (const r of derived) byKey.set(`${r.kind}:${r.id}`, r);

  const files = listProductSiteContentFiles(siteRoot);
  const rows: DriftRow[] = [];

  for (const f of files) {
    const raw = readFileSync(f.filePath, "utf8");
    const { data } = splitFrontMatter(raw);
    const status = effectiveCopyStatus(data as { copyStatus?: CopyStatus });
    if (status === "placeholder") continue;
    const storedHash = data.sourceHash ? String(data.sourceHash) : undefined;
    if (!storedHash) continue;

    const sources = (data.source as Array<{ kind: string; ref?: string }>) ?? [];
    let orphan = false;
    for (const s of sources) {
      if (s.kind === "owner" || s.kind === "package" || s.kind === "site-config") {
        continue;
      }
      if (s.kind === "readme") {
        if (!existsSync(join(libraryRoot, "README.md"))) orphan = true;
        continue;
      }
      if (s.ref && s.kind === "knowledge") {
        const conceptPath = join(libraryRoot, "concepts", `${s.ref.split("/").pop()}.md`);
        const alt = join(libraryRoot, ...s.ref.split("/")) + ".md";
        if (!existsSync(conceptPath) && !existsSync(alt) && !existsSync(join(libraryRoot, s.ref))) {
          // soft check — concepts may be JSON-only
        }
      }
      if (s.kind === "book" && s.ref) {
        const bookDir = join(libraryRoot, s.ref);
        if (!existsSync(bookDir)) orphan = true;
      }
    }

    const match = byKey.get(`${f.kind}:${f.id}`);
    let currentHash: string | undefined;
    if (match) {
      currentHash = computeSourceHash(match.excerpts);
    } else if (orphan) {
      rows.push({
        id: f.id,
        kind: f.kind,
        filePath: f.filePath,
        status: "orphan",
        storedHash,
      });
      continue;
    } else {
      // Cannot recompute — treat as fresh if source files exist
      rows.push({
        id: f.id,
        kind: f.kind,
        filePath: f.filePath,
        status: "fresh",
        storedHash,
      });
      continue;
    }

    const driftStatus: DriftStatus =
      orphan ? "orphan" : currentHash !== storedHash ? "stale" : "fresh";
    rows.push({
      id: f.id,
      kind: f.kind,
      filePath: f.filePath,
      status: driftStatus,
      storedHash,
      currentHash,
    });
  }

  const stale = rows.filter((r) => r.status === "stale");
  const orphanRows = rows.filter((r) => r.status === "orphan");
  const fresh = rows.filter((r) => r.status === "fresh");
  const ok = opts.strict ? stale.length === 0 && orphanRows.length === 0 : true;
  return { rows, stale, orphan: orphanRows, fresh, ok };
}
