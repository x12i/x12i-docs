/**
 * Publish gate for product-site (FR-28).
 */
import { loadProductSite, resolveProductSiteRoot } from "@x12i/docify-core";
import { effectiveCopyStatus } from "./copy/lifecycle.js";
import { lintProductSiteCopy } from "./lint/run.js";

export type PublishGateResult = {
  ok: boolean;
  blockers: Array<{
    id: string;
    kind: string;
    copyStatus: string;
    reason: string;
  }>;
  lintErrors: number;
  remediation: string;
};

export function checkProductSitePublishGate(root: string): PublishGateResult {
  const siteRoot = resolveProductSiteRoot(root);
  const model = loadProductSite(siteRoot);
  const blockers: PublishGateResult["blockers"] = [];

  const check = (
    kind: string,
    rec: { id: string; copyStatus?: string; gaps?: unknown[] },
  ) => {
    const status = effectiveCopyStatus(rec as never);
    if (status === "placeholder" || status === "derived" || status === "gap") {
      blockers.push({
        id: rec.id,
        kind,
        copyStatus: status,
        reason: `copyStatus is ${status} (only approved is publishable)`,
      });
    }
  };

  for (const f of model.features) check("features", f);
  for (const s of model.stories) check("stories", s);
  for (const v of model.values) check("values", v);
  for (const f of model.faq) check("faq", f);
  for (const g of model.guides) check("guides", g);
  for (const p of model.pages) check("pages", p);
  for (const c of model.commands) check("commands", c);

  const lint = lintProductSiteCopy({ root: siteRoot, target: "publish" });
  for (const e of lint.errors) {
    if (e.ruleId === "unapproved" || e.ruleId === "placeholder-status" || e.ruleId === "open-gap") {
      continue; // already in blockers
    }
    blockers.push({
      id: e.id ?? "?",
      kind: e.kind ?? "lint",
      copyStatus: "lint-error",
      reason: `${e.ruleId}: ${e.message}`,
    });
  }

  return {
    ok: blockers.length === 0 && lint.ok,
    blockers,
    lintErrors: lint.errors.length,
    remediation:
      "Run `docify product-site review .`, fix gaps, then ask the owner to approve (`docify product-site approve . --all --by <owner>`).",
  };
}
