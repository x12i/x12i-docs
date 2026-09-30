import type { BrandTokens, ProductSiteConfig } from "../schemas/types.js";

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Minimal inline MD: **bold**, `code`, [text](href) */
export function mdInline(src: string): string {
  let s = escapeHtml(src);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2">$1</a>',
  );
  return s;
}

/** Very small block MD for section bodies (paragraphs + fenced code). */
export function mdBlocks(src: string): string {
  const parts = src.trim().split(/\n\n+/);
  return parts
    .map((block) => {
      if (block.startsWith("```")) {
        const lines = block.split("\n");
        const body = lines.slice(1, lines[lines.length - 1] === "```" ? -1 : undefined).join("\n");
        return `<pre class="md-pre"><code>${escapeHtml(body)}</code></pre>`;
      }
      return `<p class="lead">${mdInline(block.replace(/\n/g, " "))}</p>`;
    })
    .join("\n");
}

export function brandStyleTag(brand: BrandTokens): string {
  return `<style>:root{
  --bg:${brand.bg};
  --surface:${brand.surface};
  --surface2:${brand.surface2};
  --border:${brand.border};
  --text:${brand.text};
  --muted:${brand.muted};
  --accent:${brand.accent};
  --accent-dim:${brand.accentDim};
  --red:${brand.danger};
  --amber:${brand.warning};
  --mono:${brand.fontMono};
  --sans:${brand.fontSans};
}</style>`;
}

export function seoTitle(site: ProductSiteConfig, pageTitle?: string, template?: string): string {
  const t = template || site.seo.titleTemplate;
  if (!pageTitle) {
    return site.seo.defaultTitle
      .replace("{productName}", site.productName)
      .replace("{tagline}", site.tagline);
  }
  return t
    .replace("{page}", pageTitle)
    .replace("{productName}", site.productName)
    .replace("{tagline}", site.tagline);
}

export function routeToFile(route: string): string {
  if (route === "/" || route === "") return "index.html";
  const clean = route.replace(/^\//, "").replace(/\/$/, "");
  return `${clean}.html`;
}

export function accentHeadline(text: string): string {
  // Support "main <em>accent</em>" via trailing clause after " | " or use last sentence span
  // Authors may include {{accent}}...{{/accent}}
  return escapeHtml(text)
    .replace(/\{\{accent\}\}/g, '<span class="m">')
    .replace(/\{\{\/accent\}\}/g, "</span>")
    .replace(/\n/g, "<br>");
}
