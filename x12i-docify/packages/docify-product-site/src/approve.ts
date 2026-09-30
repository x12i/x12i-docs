/**
 * `docify product-site approve` (FR-26).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import {
  listProductSiteContentFiles,
  resolveProductSiteRoot,
  splitFrontMatter,
  type CopyStatus,
} from "@x12i/docify-core";
import { serializeFrontMatterFile } from "./copy/frontmatter.js";
import { effectiveCopyStatus, hasOpenGaps } from "./copy/lifecycle.js";
import { lintProductSiteCopy } from "./lint/run.js";

export type ApproveOptions = {
  root: string;
  ids?: string[];
  kind?: string;
  all?: boolean;
  revoke?: boolean;
  by?: string;
};

export type ApproveRow = {
  id: string;
  kind: string;
  filePath: string;
  action: "approved" | "revoked" | "refused" | "skipped";
  reason?: string;
  approvedBy?: string;
  approvedAt?: string;
};

function resolveApprover(by?: string): string {
  if (by) return by;
  if (process.env.DOCIFY_APPROVER) return process.env.DOCIFY_APPROVER;
  try {
    return execSync("git config user.name", { encoding: "utf8" }).trim() || "unknown";
  } catch {
    return "unknown";
  }
}

function refusePlaceholders(filePath: string): string | null {
  const raw = readFileSync(filePath, "utf8");
  const banned =
    /\b(acme|lorem ipsum|todo|tbd|fixme|xxx|placeholder|coming soon)\b/i;
  if (banned.test(raw)) {
    return "contains placeholder tokens";
  }
  return null;
}

export function approveProductSiteCopy(opts: ApproveOptions): {
  rows: ApproveRow[];
} {
  const siteRoot = resolveProductSiteRoot(opts.root);
  const files = listProductSiteContentFiles(siteRoot);
  const approver = resolveApprover(opts.by);
  const now = new Date().toISOString();
  const rows: ApproveRow[] = [];

  const selected = files.filter((f) => {
    if (opts.kind && f.kind !== opts.kind) return false;
    if (opts.all) return true;
    if (opts.ids?.length) return opts.ids.includes(f.id);
    return false;
  });

  if (!opts.all && !opts.ids?.length && !opts.kind) {
    return {
      rows: [
        {
          id: "*",
          kind: "*",
          filePath: siteRoot,
          action: "refused",
          reason: "specify --all, --id, or --kind",
        },
      ],
    };
  }

  for (const f of selected) {
    if (!existsSync(f.filePath)) continue;
    const raw = readFileSync(f.filePath, "utf8");
    const { data, body } = splitFrontMatter(raw);
    const status = effectiveCopyStatus(data as { copyStatus?: CopyStatus });

    if (opts.revoke) {
      data.copyStatus = "derived";
      delete data.approvedBy;
      delete data.approvedAt;
      writeFileSync(
        f.filePath,
        serializeFrontMatterFile(data, body),
        "utf8",
      );
      rows.push({
        id: f.id,
        kind: f.kind,
        filePath: f.filePath,
        action: "revoked",
      });
      continue;
    }

    const tokenRefuse = refusePlaceholders(f.filePath);
    if (tokenRefuse) {
      rows.push({
        id: f.id,
        kind: f.kind,
        filePath: f.filePath,
        action: "refused",
        reason: tokenRefuse,
      });
      continue;
    }
    if (hasOpenGaps(data as never) || status === "gap") {
      rows.push({
        id: f.id,
        kind: f.kind,
        filePath: f.filePath,
        action: "refused",
        reason: "open gaps",
      });
      continue;
    }
    if (
      (status === "derived" || status === "approved") &&
      (!Array.isArray(data.source) || data.source.length === 0)
    ) {
      rows.push({
        id: f.id,
        kind: f.kind,
        filePath: f.filePath,
        action: "refused",
        reason: "missing source",
      });
      continue;
    }
    if (status === "placeholder") {
      rows.push({
        id: f.id,
        kind: f.kind,
        filePath: f.filePath,
        action: "refused",
        reason: "placeholder status",
      });
      continue;
    }

    data.copyStatus = "approved";
    data.approvedBy = approver;
    data.approvedAt = now;
    writeFileSync(f.filePath, serializeFrontMatterFile(data, body), "utf8");
    rows.push({
      id: f.id,
      kind: f.kind,
      filePath: f.filePath,
      action: "approved",
      approvedBy: approver,
      approvedAt: now,
    });
  }

  // Re-lint refused already handled; noop
  void lintProductSiteCopy;

  return { rows };
}
