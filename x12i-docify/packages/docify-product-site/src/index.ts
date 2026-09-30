/**
 * @x12i/docify-product-site — render + copy lifecycle for product mini-sites.
 */

export type * from "./schemas/types.js";
export { SECTION_TYPES, PAGE_KINDS } from "./schemas/registry.js";
export { renderProductPage } from "./render/page.js";
export { renderSection } from "./render/section.js";
export { brandStyleTag, escapeHtml, mdInline } from "./render/util.js";
export { validateHostname } from "./publish/hostname.js";

export {
  effectiveCopyStatus,
  isPublishableCopy,
  needsOwnerAttention,
  hasOpenGaps,
} from "./copy/lifecycle.js";
export { computeSourceHash } from "./copy/hash.js";
export {
  backupContentVersion,
  listContentVersions,
  restoreContentVersion,
  versionsDirFor,
} from "./copy/versions.js";
export { serializeFrontMatterFile } from "./copy/frontmatter.js";

export {
  deriveProductSiteCopy,
  type DeriveOptions,
  type DeriveResult,
  type DeriveFileResult,
} from "./derive/run.js";
export { loadDeriveSources } from "./derive/sources.js";

export {
  lintProductSiteCopy,
  type LintProductSiteCopyOptions,
  type LintProductSiteCopyResult,
} from "./lint/run.js";
export { collectCopyLintIssues } from "./lint/rules.js";

export {
  reviewProductSiteCopy,
  formatReviewTable,
  type ReviewRow,
  type ReviewResult,
} from "./review.js";
export {
  approveProductSiteCopy,
  type ApproveOptions,
  type ApproveRow,
} from "./approve.js";
export {
  driftProductSiteCopy,
  type DriftResult,
  type DriftRow,
} from "./drift.js";
export {
  checkProductSitePublishGate,
  type PublishGateResult,
} from "./publish-gate.js";
