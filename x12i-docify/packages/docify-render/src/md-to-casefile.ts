import { marked } from "marked";
import type { ChapterEntry } from "@x12i/docify-core";
import { extractChapters } from "./extract-chapters.js";

export type RenderBookOptions = {
  title: string;
  kicker?: string;
  color?: string;
  cssHref?: string;
};

const SCREEN_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap";

function escapeAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type CalloutKind = "tip" | "watch" | "remember" | "tech" | "field";

const CALLOUT_RE =
  /^(Tip|Watch|Remember|Tech|Field)\s*:\s*/i;

function calloutKind(label: string): CalloutKind {
  const k = label.toLowerCase();
  if (k === "tip") return "tip";
  if (k === "watch") return "watch";
  if (k === "remember") return "remember";
  if (k === "tech") return "tech";
  return "field";
}

/** Map GFM blockquotes that start with Tip:/Watch:/Remember: into .box callouts. */
export function enhanceCalloutBlockquotes(html: string): string {
  return html.replace(
    /<blockquote>\s*([\s\S]*?)<\/blockquote>/gi,
    (full, inner: string) => {
      const text = inner.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const m = text.match(CALLOUT_RE);
      if (!m) return full;

      const kind = calloutKind(m[1]);
      const stamp = m[1].toUpperCase();

      let replaced = false;
      const body = inner.replace(/<p>([\s\S]*?)<\/p>/i, (_p, pInner: string) => {
        if (replaced) return _p;
        replaced = true;
        const cleaned = String(pInner).replace(CALLOUT_RE, "").trim();
        return cleaned ? `<p>${cleaned}</p>` : "";
      });

      return `<div class="box -${kind}"><span class="stamp">${escapeHtml(stamp)}</span>${body}</div>`;
    },
  );
}

/** Render BOOK.md to case-file HTML with .chapter markers. */
export async function renderBookHtml(
  markdown: string,
  opts: RenderBookOptions,
): Promise<{ html: string; chapters: ChapterEntry[] }> {
  const chapters = extractChapters(markdown);
  const color = opts.color || "#16324f";
  const cssHref = opts.cssHref || "../assets/book.css";
  const parts: string[] = [];

  for (const ch of chapters) {
    const bodyMd = ch.markdown;
    let bodyHtml = await marked.parse(bodyMd, { async: true, gfm: true });
    if (typeof bodyHtml !== "string") bodyHtml = String(bodyHtml);
    bodyHtml = enhanceCalloutBlockquotes(bodyHtml);
    const tabColor = color;
    parts.push(`
<div class="chapter" id="${escapeAttr(ch.slug)}" style="--tab-color:${escapeAttr(tabColor)};">
  <div class="chapter-header">
    <span class="chapter-tab">Case file</span>
    <p class="chapter-kicker">${escapeAttr(opts.kicker || "CASE FILE")}</p>
    <h1 class="chapter-title">${escapeAttr(ch.title)}</h1>
  </div>
  <div class="chapter-body">
${bodyHtml}
  </div>
</div>`);
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeAttr(opts.title)}</title>
<link rel="stylesheet" href="${escapeAttr(cssHref)}">
<link rel="stylesheet" media="screen" href="${escapeAttr(SCREEN_FONTS_HREF)}">
</head>
<body class="book-document">
<div class="book-shell">
${parts.join("\n")}
</div>
</body>
</html>
`;

  return {
    html,
    chapters: chapters.map(({ slug, title, level, order }) => ({
      slug,
      title,
      level,
      order,
    })),
  };
}
