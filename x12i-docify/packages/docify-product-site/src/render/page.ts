import type { ProductSitePage, RenderCtx } from "../schemas/types.js";
import { brandStyleTag, seoTitle } from "./util.js";
import { renderFooter, renderHead, renderNav } from "./chrome.js";
import { renderSection } from "./section.js";

export function renderProductPage(page: ProductSitePage, ctx: RenderCtx): string {
  const title = seoTitle(ctx.site, page.seoTitle || page.title, page.seoTitle ? undefined : ctx.site.seo.titleTemplate);
  // If page.seoTitle is a raw string without placeholders, use it; else template with page.title
  const finalTitle = page.seoTitle?.includes("{")
    ? seoTitle(ctx.site, page.title, page.seoTitle)
    : page.seoTitle || seoTitle(ctx.site, page.title);

  const sections = page.sections.map((s) => renderSection(s, ctx)).join("\n<hr>\n");

  return `${renderHead(ctx, finalTitle)}
${brandStyleTag(ctx.site.brand)}
</head>
<body>
${renderNav(ctx)}
<main>
${sections}
</main>
${renderFooter(ctx)}
<script src="${ctx.assetBase}/nav.js" defer></script>
<script src="${ctx.assetBase}/copy.js" defer></script>
<script src="${ctx.assetBase}/plantuml.js" defer></script>
</body>
</html>
`;
}

/** Convenience for builds that only have a page id */
export function renderPageById(pageId: string, baseCtx: Omit<RenderCtx, "page" | "route">): string {
  const page = baseCtx.model.pages.find((p) => p.id === pageId);
  if (!page) throw new Error(`Unknown page: ${pageId}`);
  const ctx: RenderCtx = { ...baseCtx, page, route: page.route };
  return renderProductPage(page, ctx);
}
