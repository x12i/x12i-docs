import { marked } from "marked";
import type {
  Book,
  Catalog,
  LoadedSitePage,
  SiteConfig,
  SitePage,
} from "@x12i/docify-core";
import { fileProtocolGuardScript } from "./serve-notice.js";

export type RenderSitePageOptions = {
  site: SiteConfig;
  catalog: Catalog;
  cssHrefs?: string[];
  /** Relative path to app.js for hydration pages. */
  appJsHref?: string;
  /** When true, emit hydrate markers for catalog / use-cases / audience. */
  hydrate?: boolean;
  /** Command shown when a page is opened over file:// instead of HTTP. */
  serveCommand?: string;
  /** Whole-library download paths for the install callout. */
  libraryDownloads?: {
    md: string;
    pdf: string | null;
  };
};

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function ctaClass(variant: string | undefined): string {
  if (variant === "secondary") return "btn btn-secondary";
  if (variant === "link") return "btn btn-link";
  return "btn btn-primary";
}

function renderCtas(
  ctas: { label: string; href: string; variant?: string }[],
): string {
  if (!ctas.length) return "";
  return `<div class="cta-row">${ctas
    .map(
      (c) =>
        `<a class="${ctaClass(c.variant)}" href="${escapeHtml(c.href)}">${escapeHtml(c.label)}</a>`,
    )
    .join("")}</div>`;
}

function renderHeader(site: SiteConfig, page: SitePage, mode: "product" | "docs"): string {
  if (page.nav === false) return "";
  const brand = site.product || site.brand.split("·")[0]!.trim();
  const nav =
    mode === "docs"
      ? site.nav ?? [
          { label: "Getting started", href: "/getting-started" },
          { label: "Use cases", href: "/use-cases" },
          { label: "Catalog", href: "/catalog" },
        ]
      : [
          { label: "Product", href: "/#product" },
          { label: "Docs", href: "/docs" },
        ];
  const badge =
    mode === "docs"
      ? `<span class="brand-badge">docs</span>`
      : "";
  const extra =
    mode === "docs" && site.productUrl
      ? `<a class="nav-external" href="${escapeHtml(site.productUrl)}">${escapeHtml(brand)}.x12i.com ↗</a>`
      : mode === "product"
        ? `<a class="btn btn-primary btn-sm" href="/docs">Read the docs →</a>`
        : "";

  return `<header class="site-header">
  <a class="brand" href="${mode === "docs" ? "/docs" : "/"}">
    <span class="brand-mark" aria-hidden="true"></span>
    <span class="brand-name">${escapeHtml(brand.toLowerCase())}</span>
    ${badge}
  </a>
  <button type="button" class="nav-toggle" aria-label="Menu" data-nav-toggle>Menu</button>
  <nav class="site-nav" data-site-nav>
    ${nav.map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`).join("")}
    ${extra}
  </nav>
</header>`;
}

function renderFooter(site: SiteConfig, page: SitePage): string {
  const links =
    page.footer?.links ??
    site.footerLinks ??
    [
      { label: "Docs home", href: "/docs" },
      { label: "Getting started", href: "/getting-started" },
      { label: "Use cases", href: "/use-cases" },
      { label: "Catalog", href: "/catalog" },
      { label: "Agents/SDK", href: "/agents" },
    ];
  const left = site.footer || site.siteUrl.replace(/^https?:\/\//, "");
  const metaParts: string[] = [];
  if (site.packageVersion) metaParts.push(`v${site.packageVersion}`);
  if (site.updatedAt) {
    const day = site.updatedAt.slice(0, 10);
    metaParts.push(`Updated ${day}`);
  }
  const meta = metaParts.length
    ? `\n  <div class="footer-meta">${escapeHtml(metaParts.join(" · "))}</div>`
    : "";
  return `<footer class="site-footer">
  <div class="footer-brand">
  <div class="footer-id">${escapeHtml(left)}</div>${meta}
  </div>
  <nav class="footer-nav">
    ${links.map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`).join("")}
  </nav>
</footer>`;
}

function renderHero(page: SitePage): string {
  const h = page.hero;
  if (!h) return "";
  return `<section class="hero">
  ${h.kicker ? `<div class="hero-kicker">${escapeHtml(h.kicker)}</div>` : ""}
  <h1>${escapeHtml(h.headline)}</h1>
  ${h.lead ? `<p class="hero-lead">${escapeHtml(h.lead)}</p>` : ""}
  ${renderCtas(h.ctas || [])}
</section>`;
}

/** Entry pages where the knowledge-SDK install must be obvious immediately. */
const INSTALL_ENTRY_PAGES = new Set<SitePage["page"]>([
  "product-home",
  "docs-home",
  "getting-started",
  "audience-chooser",
  "catalog",
  "use-cases",
  "agents",
]);

type InstallSection = Extract<SitePage["sections"][number], { type: "install" }>;

function renderInstallCallout(
  site: SiteConfig,
  section?: InstallSection,
  libraryDownloads?: RenderSitePageOptions["libraryDownloads"],
): string {
  const primary =
    section?.command?.trim() || `npm i -D ${site.knowledgePackage}`;
  const title = section?.title || "Install for agents & tooling";
  const lead = section?.lead
    ? escapeHtml(section.lead)
    : `Knowledge SDK — install as a <strong>devDependency</strong> only (not a production runtime).`;
  const extras = (section?.commands || [])
    .map((c) => {
      const label = c.label
        ? `<div class="install-cmd-label">${escapeHtml(c.label)}</div>`
        : "";
      return `${label}<pre class="install-cmd"><code>${escapeHtml(c.command)}</code></pre>`;
    })
    .join("");
  const why = (section?.why || [])
    .map((w) => `<li>${escapeHtml(w)}</li>`)
    .join("");
  const whyHtml = why
    ? `<div class="install-why"><div class="install-why-title">Why install it</div><ul class="install-why-list">${why}</ul></div>`
    : "";
  const whenHtml = section?.when
    ? `<p class="install-when"><span class="install-flag">When</span> ${escapeHtml(section.when)}</p>`
    : "";
  const notForHtml = section?.notFor
    ? `<p class="install-not-for"><span class="install-flag">Not for</span> ${escapeHtml(section.notFor)}</p>`
    : "";
  const mdHref = `/${(libraryDownloads?.md || "downloads/library/all.md").replace(/^\//, "")}`;
  const pdfHref = libraryDownloads?.pdf
    ? `/${libraryDownloads.pdf.replace(/^\//, "")}`
    : null;
  const pdfAlt = pdfHref
    ? ` · <a href="${escapeHtml(pdfHref)}">ebook PDF</a>`
    : "";
  return `<section class="install-callout" aria-label="Install knowledge package">
  <div class="install-callout-inner">
    <div class="install-kicker">npm</div>
    <h2 class="install-title">${escapeHtml(title)}</h2>
    <p class="install-lead">${lead}</p>
    <pre class="install-cmd install-cmd-primary"><code>${escapeHtml(primary)}</code></pre>
    ${extras}
    ${whyHtml}
    ${whenHtml}
    ${notForHtml}
    <p class="install-more"><a href="/agents">Agents / SDK details →</a> · <a href="/agent-manifest.json">agent-manifest.json</a></p>
  </div>
  <p class="install-alt">
    <span class="install-alt-label">Less recommended</span>
    <a class="install-alt-link" href="${escapeHtml(mdHref)}">Download the full library as Markdown</a>${pdfAlt}
    <span class="install-alt-note">Useful when working with a web LLM assistant that cannot install packages — paste or attach the file instead of using the SDK.</span>
  </p>
</section>`;
}

function bookCard(book: Book): string {
  const num = book.id.split("-")[0] || book.id;
  const tags = book.audiences
    .map((a) => {
      const primary =
        a === "builders" && book.buildersPrimary ? " · primary" : "";
      const cls = a === "builders" ? "tag tag-alt" : "tag";
      const label = a === "developers" ? "Dev" : `Builder${primary}`;
      return `<span class="${cls}">${escapeHtml(label)}</span>`;
    })
    .join("");
  return `<a class="book-card" href="/books/${escapeHtml(book.id)}">
  <span class="book-num">Book ${escapeHtml(num)}</span>
  <span class="book-title">${escapeHtml(book.title)}</span>
  <span class="tag-row">${tags}</span>
</a>`;
}

function renderSection(
  section: SitePage["sections"][number],
  catalog: Catalog,
  page: SitePage,
  site: SiteConfig,
): string {
  switch (section.type) {
    case "capabilities":
      return `<section class="section" id="product">
  ${section.title ? `<h2 class="section-kicker">${escapeHtml(section.title)}</h2>` : ""}
  <div class="grid-cells">${section.cells
    .map(
      (c) =>
        `<a class="grid-cell grid-cell-link" href="${escapeHtml(c.href)}"><div class="cell-title">${escapeHtml(c.title)}</div><div class="cell-body">${escapeHtml(c.body)}</div></a>`,
    )
    .join("")}</div>
</section>`;
    case "trust":
      return `<section class="trust-strip"><div class="trust-inner">${section.items
        .map((i) => `<span>${escapeHtml(i)}</span>`)
        .join("")}</div></section>`;
    case "featured": {
      const books = section.bookIds
        .map((id) => catalog.books.find((b) => b.id === id))
        .filter((b): b is Book => !!b);
      return `<section class="section">
  <div class="section-head">
    <h2>${escapeHtml(section.title || "From the library")}</h2>
    <a class="section-link" href="/catalog">View full catalog →</a>
  </div>
  <div class="book-card-grid">${books.map(bookCard).join("")}</div>
</section>`;
    }
    case "tracks":
      return `<section class="section tracks">${section.tracks
        .map((t) => {
          const accent = t.accent === "accent-alt" ? "track-alt" : "track-main";
          const steps = t.steps
            .map((s, i) => {
              const inner = s.href
                ? `<a href="${escapeHtml(s.href)}">${escapeHtml(s.text)}</a>`
                : escapeHtml(s.text);
              return `<li><span class="step-num">${i + 1}</span><span class="step-text">${inner}</span></li>`;
            })
            .join("");
          return `<div class="track ${accent}">
  <div class="tag ${t.accent === "accent-alt" ? "tag-alt" : ""}">${escapeHtml(t.label)}</div>
  <ol class="step-list">${steps}</ol>
  ${t.note ? `<p class="track-note">${escapeHtml(t.note)}</p>` : ""}
  ${t.cta ? renderCtas([t.cta]) : ""}
</div>`;
        })
        .join("")}</section>`;
    case "audience-cards":
      return `<section class="section audience-grid" data-hydrate="audience">${section.cards
        .map((c) => {
          const alt = c.roleId === "builders";
          return `<div class="audience-card ${alt ? "audience-alt" : ""}">
  <span class="tag ${alt ? "tag-alt" : ""}">${escapeHtml(c.roleId)}</span>
  <h2>${escapeHtml(c.title)}</h2>
  <p>${escapeHtml(c.body)}</p>
  ${c.path ? `<div class="path-line">${escapeHtml(c.path)}</div>` : ""}
  <a class="btn ${alt ? "btn-alt" : "btn-primary"}" href="${escapeHtml(c.cta.href)}">${escapeHtml(c.cta.label)}</a>
</div>`;
        })
        .join("")}</section>`;
    case "note":
      return `<section class="section"><div class="note">${
        section.title
          ? `<div class="note-title">${escapeHtml(section.title)}</div>`
          : ""
      }<div class="note-body">${escapeHtml(section.body)}</div></div></section>`;
    case "install":
      return renderInstallCallout(site, section);
    case "catalog-table":
      return `<section class="section" data-hydrate="catalog">
  <div id="catalog-root" class="list-table-wrap" data-coming-soon="${escapeHtml(
    (section.comingSoon || []).join("|"),
  )}"></div>
</section>`;
    case "use-case-lists":
      return `<section class="section" data-hydrate="use-cases"><div id="use-cases-root"></div></section>`;
    case "tutorials": {
      const book = catalog.books.find((b) => b.id === section.bookId);
      if (!book) return "";
      const audience = section.audience ?? book.audiences[0]!;
      const title = section.title || `Tutorials — ${book.title}`;
      return `<section class="section tutorials-section" data-hydrate="tutorials" data-book="${escapeHtml(book.id)}" data-audience="${escapeHtml(audience)}">
  <div class="section-head">
    <h2>${escapeHtml(title)}</h2>
    <a class="section-link" href="/books/${escapeHtml(book.id)}">Open the book →</a>
  </div>
  ${section.lead ? `<p class="section-lead">${escapeHtml(section.lead)}</p>` : ""}
  <div class="tutorials-root" id="tutorials-root-${escapeHtml(book.id)}">
    <a class="btn btn-secondary" href="/read?book=${encodeURIComponent(book.id)}&role=${encodeURIComponent(audience)}">Start reading</a>
  </div>
</section>`;
    }
    default:
      return "";
  }
}

function chromeMode(page: SitePage): "product" | "docs" {
  return page.page === "product-home" ? "product" : "docs";
}

function styleVars(site: SiteConfig): string {
  const parts: string[] = [];
  if (site.accent) parts.push(`--accent:${site.accent}`);
  if (site.accentAlt) parts.push(`--accent-alt:${site.accentAlt}`);
  return parts.length ? ` style="${parts.join(";")}"` : "";
}

export async function renderSitePageHtml(
  loaded: LoadedSitePage,
  opts: RenderSitePageOptions,
): Promise<string> {
  const { page, body } = loaded;
  const site = opts.site;
  const catalog = opts.catalog;
  const css = opts.cssHrefs ?? ["/assets/site.css", "/assets/extras.css"];
  const appJs = opts.appJsHref ?? "/app.js";

  // Expand featured shorthand into a section if needed
  const sections = [...page.sections];
  if (page.featured?.length && !sections.some((s) => s.type === "featured")) {
    sections.push({
      type: "featured",
      title: "Featured books",
      bookIds: page.featured,
    });
  }

  const installSection = sections.find(
    (s): s is InstallSection => s.type === "install",
  );
  const restSections = sections.filter((s) => s.type !== "install");
  const installHtml =
    installSection || INSTALL_ENTRY_PAGES.has(page.page)
      ? renderInstallCallout(site, installSection, opts.libraryDownloads)
      : "";

  let bodyHtml = "";
  if (body.trim()) {
    const parsed = await marked.parse(body, { async: true, gfm: true });
    bodyHtml = `<section class="section prose">${typeof parsed === "string" ? parsed : String(parsed)}</section>`;
  }

  const hydrateKinds = new Set(
    restSections
      .filter(
        (s) =>
          s.type === "catalog-table" ||
          s.type === "use-case-lists" ||
          s.type === "audience-cards" ||
          s.type === "tutorials",
      )
      .map((s) => s.type),
  );
  const needsApp =
    hydrateKinds.size > 0 ||
    page.page === "catalog" ||
    page.page === "use-cases" ||
    page.page === "agents" ||
    page.page === "audience-chooser" ||
    page.page === "journey";

  const mode = chromeMode(page);

  // Install callout always sits directly under the hero on entry pages.
  const sectionsHtml = restSections
    .map((s) => renderSection(s, catalog, page, site))
    .join("\n");
  const journeyHtml =
    page.page === "journey"
      ? `<section class="section journey-section" data-hydrate="journey"><div id="journey-root"><p class="journey-loading">Loading the journey…</p></div></section>`
      : "";
  const mainTop = `${renderHero(page)}\n${installHtml}\n${journeyHtml}\n${sectionsHtml}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
${css.map((h) => `<link rel="stylesheet" href="${escapeHtml(h)}">`).join("\n")}
${fileProtocolGuardScript({ serveCommand: opts.serveCommand })}
</head>
<body class="page-${escapeHtml(page.page)}"${styleVars(site)} data-page="${escapeHtml(page.page)}">
<div class="page-shell">
${renderHeader(site, page, mode)}
<main>
${mainTop}
${bodyHtml}
</main>
${renderFooter(site, page)}
</div>
${needsApp ? `<script src="${escapeHtml(appJs)}"></script>` : ""}
<script>
document.querySelectorAll("[data-nav-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector("[data-site-nav]")?.classList.toggle("open");
  });
});
</script>
${
  needsApp
    ? `<script>
if (typeof hydratePage === "function") hydratePage(document.body.dataset.page);
</script>`
    : ""
}
</body>
</html>`;
}

export type RenderBookLandingOptions = RenderSitePageOptions & {
  book: Book;
  /** Optional downloads from agent manifest. */
  downloads?: { md?: Record<string, string>; pdf?: Record<string, string | null> };
};

export async function renderBookLandingHtml(
  loaded: LoadedSitePage | null,
  opts: RenderBookLandingOptions,
): Promise<string> {
  const book = opts.book;
  const page: SitePage = loaded?.page ?? {
    page: "book-landing",
    route: `/books/${book.id}`,
    title: book.title,
    nav: true,
    bookId: book.id,
    hero: {
      kicker: `Book ${book.id.split("-")[0]}`,
      headline: book.title,
      lead: book.blurb,
      ctas: [],
    },
    sections: [],
  };

  const site = opts.site;
  const catalog = opts.catalog;
  const css = opts.cssHrefs ?? ["/assets/site.css", "/assets/extras.css"];
  const num = book.id.split("-")[0] || book.id;
  const prereq = (page.prerequisites || [])
    .map((id) => catalog.books.find((b) => b.id === id))
    .filter((b): b is Book => !!b);
  const related = (page.related || [])
    .map((id) => catalog.books.find((b) => b.id === id))
    .filter((b): b is Book => !!b);

  // One control per audience: a labeled read button (no separate tag row —
  // duplicated tags stacked over the CTAs read as noise).
  const readCtas = book.audiences
    .map((a) => {
      const alt = a === "builders";
      const role = catalog.roles.find((r) => r.id === a);
      const label = role?.label ?? (a === "developers" ? "Developers" : "Builders");
      return `<a class="btn ${alt ? "btn-alt" : "btn-primary"}" href="/read?book=${encodeURIComponent(book.id)}&role=${encodeURIComponent(a)}">Read for ${escapeHtml(label.toLowerCase())}</a>`;
    })
    .join("");

  const assetBits: string[] = [];
  if (page.assets?.diagrams != null) assetBits.push(`${page.assets.diagrams} diagrams`);
  if (page.assets?.screenshots != null)
    assetBits.push(`${page.assets.screenshots} screenshots`);

  const lead = page.hero?.lead || book.subtitle || book.blurb;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(book.title)} · ${escapeHtml(site.brand)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
${css.map((h) => `<link rel="stylesheet" href="${escapeHtml(h)}">`).join("\n")}
${fileProtocolGuardScript({ serveCommand: opts.serveCommand })}
</head>
<body class="page-book-landing"${styleVars(site)} data-page="book-landing">
<div class="page-shell">
${renderHeader(site, page, "docs")}
<main>
  <div class="crumb"><a href="/catalog">← Catalog</a></div>
  <section class="hero book-hero">
    <div class="hero-kicker">Book ${escapeHtml(num)}</div>
    <h1>${escapeHtml(book.title)}</h1>
    <p class="hero-lead">${escapeHtml(lead)}</p>
    <div class="cta-row">${readCtas}</div>
  </section>
  <section class="section meta-grid">
    ${
      prereq.length
        ? `<div class="meta-card"><div class="meta-label">Prerequisites</div><div class="meta-body">${prereq
            .map((b) => `<a href="/books/${escapeHtml(b.id)}">${escapeHtml(b.title)}</a>`)
            .join(", ")}</div></div>`
        : ""
    }
    ${
      assetBits.length
        ? `<div class="meta-card"><div class="meta-label">Assets</div><div class="meta-body">${escapeHtml(assetBits.join(" · "))}</div></div>`
        : ""
    }
  </section>
  ${
    related.length
      ? `<section class="section"><h2 class="section-title">Related books</h2><div class="related-row">${related
          .map(
            (b) =>
              `<a class="related-chip" href="/books/${escapeHtml(b.id)}">${escapeHtml(b.id.split("-")[0] || "")} · ${escapeHtml(b.title)}</a>`,
          )
          .join("")}</div></section>`
      : ""
  }
</main>
${renderFooter(site, page)}
</div>
<script>
document.querySelectorAll("[data-nav-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector("[data-site-nav]")?.classList.toggle("open");
  });
});
</script>
</body>
</html>`;
}
