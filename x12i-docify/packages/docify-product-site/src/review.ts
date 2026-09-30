/**
 * `docify product-site review` — list records needing owner attention (FR-25).
 */
import {
  listProductSiteContentFiles,
  loadProductSite,
  splitFrontMatter,
  type CopyStatus,
} from "@x12i/docify-core";
import { readFileSync } from "node:fs";
import { effectiveCopyStatus, needsOwnerAttention } from "./copy/lifecycle.js";

export type ReviewRow = {
  id: string;
  kind: string;
  copyStatus: CopyStatus;
  gapCount: number;
  sourceSummary: string;
  filePath: string;
};

export type ReviewResult = {
  rows: ReviewRow[];
  needingAttention: ReviewRow[];
};

export function reviewProductSiteCopy(opts: {
  root: string;
  kind?: string;
}): ReviewResult {
  const model = loadProductSite(opts.root);
  const files = listProductSiteContentFiles(opts.root);
  const byKey = new Map(files.map((f) => [`${f.kind}:${f.id}`, f] as const));

  const rows: ReviewRow[] = [];
  const push = (
    kind: string,
    rec: {
      id: string;
      copyStatus?: CopyStatus;
      gaps?: Array<{ field: string; reason: string }>;
      source?: Array<{ kind: string; ref?: string }>;
    },
  ) => {
    if (opts.kind && opts.kind !== kind) return;
    const meta = byKey.get(`${kind}:${rec.id}`);
    let gapCount = Array.isArray(rec.gaps) ? rec.gaps.length : 0;
    let source = rec.source;
    let status = effectiveCopyStatus(rec);
    if (meta) {
      const { data } = splitFrontMatter(readFileSync(meta.filePath, "utf8"));
      status = effectiveCopyStatus(data as { copyStatus?: CopyStatus });
      gapCount = Array.isArray(data.gaps) ? (data.gaps as unknown[]).length : gapCount;
      source = data.source as typeof source;
    }
    const sourceSummary = (source ?? [])
      .map((s) => `${s.kind}${s.ref ? `:${s.ref}` : ""}`)
      .join(", ");
    rows.push({
      id: rec.id,
      kind,
      copyStatus: status,
      gapCount,
      sourceSummary: sourceSummary || "(none)",
      filePath: meta?.filePath ?? `content/${kind}/${rec.id}.md`,
    });
  };

  for (const f of model.features) push("features", f);
  for (const s of model.stories) push("stories", s);
  for (const v of model.values) push("values", v);
  for (const f of model.faq) push("faq", f);
  for (const g of model.guides) push("guides", g);
  for (const p of model.pages) push("pages", p);
  for (const c of model.commands) push("commands", c);

  const needingAttention = rows.filter((r) =>
    needsOwnerAttention(r.copyStatus),
  );
  return { rows, needingAttention };
}

export function formatReviewTable(rows: ReviewRow[]): string {
  if (rows.length === 0) return "No records need attention.";
  const header = ["id", "kind", "status", "gaps", "source", "path"];
  const lines = [header.join("\t")];
  for (const r of rows) {
    lines.push(
      [
        r.id,
        r.kind,
        r.copyStatus,
        String(r.gapCount),
        r.sourceSummary,
        r.filePath,
      ].join("\t"),
    );
  }
  return lines.join("\n");
}
