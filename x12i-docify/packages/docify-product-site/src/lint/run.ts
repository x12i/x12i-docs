import {
  listProductSiteContentFiles,
  loadProductSite,
  type CopyLintIssue,
} from "@x12i/docify-core";
import { collectCopyLintIssues } from "./rules.js";

export type LintProductSiteCopyOptions = {
  root: string;
  target?: "build" | "publish";
  strict?: boolean;
};

export type LintProductSiteCopyResult = {
  ok: boolean;
  errors: CopyLintIssue[];
  warnings: CopyLintIssue[];
  issues: CopyLintIssue[];
};

export function lintProductSiteCopy(
  opts: LintProductSiteCopyOptions,
): LintProductSiteCopyResult {
  const model = loadProductSite(opts.root);
  const files = listProductSiteContentFiles(opts.root);
  const filePaths = new Map(
    files.map((f) => [`${f.kind}:${f.id}`, f.filePath] as const),
  );
  let issues = collectCopyLintIssues(model, {
    target: opts.target ?? "build",
    filePaths,
  });
  if (opts.strict) {
    issues = issues.map((i) =>
      i.severity === "warning" ? { ...i, severity: "error" as const } : i,
    );
  }
  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");
  return {
    ok: errors.length === 0,
    errors,
    warnings,
    issues,
  };
}
