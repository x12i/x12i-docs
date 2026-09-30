/**
 * @x12i/docify-product-site — public API surface (scaffold).
 * Wire implementations when merging into the Docify monorepo.
 */

export type * from "./schemas/types.js";
export { SECTION_TYPES, PAGE_KINDS } from "./schemas/registry.js";
export { renderProductPage } from "./render/page.js";
export { renderSection } from "./render/section.js";
export { brandStyleTag, escapeHtml, mdInline } from "./render/util.js";
export { validateHostname } from "./publish/hostname.js";
