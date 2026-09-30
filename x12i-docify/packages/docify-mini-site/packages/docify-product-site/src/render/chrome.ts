import type { RenderCtx } from "../schemas/types.js";
import { escapeHtml } from "./util.js";

export function renderNav(ctx: RenderCtx): string {
  const { site, route } = ctx;
  const links = site.nav
    .map((l) => {
      const active = l.href === route || (l.href !== "/" && route.startsWith(l.href));
      const cls = [l.cta ? "nav-cta" : "", active ? "active" : ""].filter(Boolean).join(" ");
      return `<li><a href="${escapeHtml(l.href)}"${cls ? ` class="${cls}"` : ""}>${escapeHtml(l.label)}</a></li>`;
    })
    .join("\n");

  const drawer = site.nav
    .map((l) => {
      const active = l.href === route;
      const cls = [l.cta ? "drawer-cta" : "", active ? "active" : ""].filter(Boolean).join(" ");
      return `<li><a href="${escapeHtml(l.href)}"${cls ? ` class="${cls}"` : ""}>${escapeHtml(l.label)}</a></li>`;
    })
    .join("\n");

  return `
<nav>
  <a href="/" class="nav-logo">${escapeHtml(site.logoText || site.product)}</a>
  <ul class="nav-links">
    ${links}
    ${site.primaryCta ? `<li><a href="${escapeHtml(site.primaryCta.href)}" class="nav-cta">${escapeHtml(site.primaryCta.label)}</a></li>` : ""}
  </ul>
  <button class="nav-mobile-toggle" id="navToggle" aria-label="Toggle menu" aria-expanded="false">
    <span id="navIcon">&#9776;</span>&nbsp;menu
  </button>
</nav>
<div class="nav-drawer" id="navDrawer">
  <ul>
    ${drawer}
    ${site.primaryCta ? `<li><a href="${escapeHtml(site.primaryCta.href)}" class="drawer-cta">${escapeHtml(site.primaryCta.label)}</a></li>` : ""}
  </ul>
</div>`;
}

export function renderFooter(ctx: RenderCtx): string {
  const { site, version } = ctx;
  const links = (site.footerLinks || [])
    .map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`)
    .join('<span class="foot-sep">·</span>');
  const meta = [
    version.packageVersion ? `v${escapeHtml(version.packageVersion)}` : null,
    version.generatedAt ? `Updated ${escapeHtml(version.generatedAt.slice(0, 10))}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return `
<footer>
  <div class="wrap footer-inner">
    <div class="footer-brand">${escapeHtml(site.productName)}</div>
    <div class="footer-links">${links}</div>
    <div class="footer-meta">${meta}</div>
  </div>
</footer>`;
}

export function renderHead(ctx: RenderCtx, title: string): string {
  const { site, assetBase } = ctx;
  const desc = escapeHtml(site.description || site.tagline);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${desc}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${assetBase}/tokens.css">
<link rel="stylesheet" href="${assetBase}/product-site.css">
`;
}
