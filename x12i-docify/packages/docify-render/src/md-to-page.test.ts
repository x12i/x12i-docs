import { describe, expect, it } from "vitest";
import { parseSitePageMarkdown } from "@x12i/docify-core";
import { renderSitePageHtml, renderBookLandingHtml } from "./md-to-page.js";

const catalog = {
  roles: [
    {
      id: "developers" as const,
      label: "Developers",
      tagline: "Build",
      description: "Integrators",
    },
    {
      id: "builders" as const,
      label: "Builders",
      tagline: "Studio",
      description: "Studio users",
    },
  ],
  families: [
    {
      id: "demo",
      name: "Demo",
      tagline: "t",
      description: "d",
      color: "#16324f",
    },
  ],
  books: [
    {
      id: "00-platform-overview",
      familyId: "demo",
      audiences: ["developers", "builders"] as ("developers" | "builders")[],
      status: "available" as const,
      kicker: "CASE · 00",
      title: "Platform Overview",
      blurb: "Whole platform",
      tags: ["start"],
      color: "#16324f",
      dir: "00-platform-overview",
    },
  ],
};

const site = {
  product: "demo",
  brand: "DEMO · DOCS",
  brandAccent: "docs",
  siteUrl: "https://docs.demo.example",
  knowledgePackage: "@example/demo-docs",
  footer: "demo docs",
  accent: "oklch(55% 0.15 260)",
  accentAlt: "oklch(60% 0.15 40)",
};

describe("renderSitePageHtml", () => {
  it("renders product-home sections", async () => {
    const loaded = parseSitePageMarkdown(`---
page: product-home
route: /
title: Demo
hero:
  kicker: Platform
  headline: One format.
  ctas:
    - label: Docs
      href: /docs
sections:
  - type: trust
    items:
      - Frozen format
  - type: featured
    bookIds:
      - 00-platform-overview
---
`);
    const html = await renderSitePageHtml(loaded, { site, catalog });
    expect(html).toContain("One format.");
    expect(html).toContain("Frozen format");
    expect(html).toContain("/books/00-platform-overview");
    expect(html).toContain("site-header");
    expect(html).toContain("npm i -D @example/demo-docs");
    expect(html).toContain("install-callout");
  });

  it("renders capability cells as drill-down links", async () => {
    const loaded = parseSitePageMarkdown(`---
page: product-home
route: /
title: Demo
sections:
  - type: capabilities
    title: The platform
    cells:
      - title: Format
        body: One envelope.
        href: /books/00-platform-overview
---
`);
    const html = await renderSitePageHtml(loaded, { site, catalog });
    expect(html).toContain('class="grid-cell grid-cell-link"');
    expect(html).toContain('href="/books/00-platform-overview"');
    expect(html).toContain("Format");
    expect(html).not.toMatch(/<div class="grid-cell"/);
  });

  it("renders explicit install section under the hero", async () => {
    const loaded = parseSitePageMarkdown(`---
page: getting-started
route: /getting-started
title: Getting started
hero:
  headline: Getting started
sections:
  - type: install
    title: Install for agents
    command: npm i -D @example/demo-docs
    commands:
      - label: Platform
        command: npm i @example/core
  - type: note
    body: Next steps
---
`);
    const html = await renderSitePageHtml(loaded, {
      site,
      catalog,
      libraryDownloads: {
        md: "downloads/library/all.md",
        pdf: null,
      },
    });
    expect(html.indexOf("install-callout")).toBeLessThan(html.indexOf("Next steps"));
    expect(html).toContain("npm i -D @example/demo-docs");
    expect(html).toContain("npm i @example/core");
    expect(html).toContain('href="/downloads/library/all.md"');
    expect(html).toContain("Download the full library as Markdown");
    expect(html).toContain("install-alt");
    expect(html).toContain("web LLM");
    expect(html).not.toContain("ebook PDF");
  });

  it("includes ebook PDF link when library PDF was built", async () => {
    const loaded = parseSitePageMarkdown(`---
page: docs-home
route: /docs
title: Docs
hero:
  headline: Docs
sections:
  - type: install
---
`);
    const html = await renderSitePageHtml(loaded, {
      site,
      catalog,
      libraryDownloads: {
        md: "downloads/library/all.md",
        pdf: "downloads/library/all.pdf",
      },
    });
    expect(html).toContain('href="/downloads/library/all.pdf"');
    expect(html).toContain("ebook PDF");
  });

  it("renders install why / when / notFor", async () => {
    const loaded = parseSitePageMarkdown(`---
page: getting-started
route: /getting-started
title: Getting started
sections:
  - type: install
    why:
      - Versioned product knowledge for your coding agent
      - Markdown packs instead of scraped HTML
    when: You wire an agent, CI check, or tooling that needs product truth.
    notFor: Production dependencies — this is documentation, not runtime.
---
`);
    const html = await renderSitePageHtml(loaded, { site, catalog });
    expect(html).toContain("install-why");
    expect(html).toContain("Versioned product knowledge for your coding agent");
    expect(html).toContain("install-when");
    expect(html).toContain("install-not-for");
    expect(html).toContain("Production dependencies — this is documentation, not runtime.");
  });

  it("renders tutorials section with hydrate marker", async () => {
    const loaded = parseSitePageMarkdown(`---
page: getting-started
route: /getting-started
title: Getting started
sections:
  - type: tutorials
    title: Tutorials
    lead: Hands-on path.
    bookId: 00-platform-overview
    audience: developers
---
`);
    const html = await renderSitePageHtml(loaded, { site, catalog });
    expect(html).toContain('data-hydrate="tutorials"');
    expect(html).toContain('data-book="00-platform-overview"');
    expect(html).toContain('data-audience="developers"');
    expect(html).toContain("/read?book=00-platform-overview&role=developers");
  });

  it("renders journey page with mount point and app script", async () => {
    const loaded = parseSitePageMarkdown(`---
page: journey
route: /journey
title: Journey
hero:
  headline: The journey
---
`);
    const html = await renderSitePageHtml(loaded, { site, catalog });
    expect(html).toContain('data-hydrate="journey"');
    expect(html).toContain('id="journey-root"');
    expect(html).toContain("app.js");
  });

  it("renders footer meta when packageVersion and updatedAt are set", async () => {
    const loaded = parseSitePageMarkdown(`---
page: docs-home
route: /docs
title: Docs
hero:
  headline: Docs home
---
`);
    const html = await renderSitePageHtml(loaded, {
      site: {
        ...site,
        packageVersion: "1.0.7",
        updatedAt: "2026-07-30T12:34:56.000Z",
      },
      catalog,
    });
    expect(html).toContain('class="footer-meta"');
    expect(html).toContain("v1.0.7 · Updated 2026-07-30");
  });

  it("omits footer meta when stamp fields are absent", async () => {
    const loaded = parseSitePageMarkdown(`---
page: docs-home
route: /docs
title: Docs
hero:
  headline: Docs home
---
`);
    const html = await renderSitePageHtml(loaded, { site, catalog });
    expect(html).toContain('class="footer-id"');
    expect(html).not.toContain("footer-meta");
  });
});

describe("renderBookLandingHtml", () => {
  it("renders one labeled read button per audience, without a tag row", async () => {
    const html = await renderBookLandingHtml(null, {
      site,
      catalog,
      book: catalog.books[0]!,
    });
    expect(html).toContain("Read for developers");
    expect(html).toContain("Read for builders");
    expect(html).toContain("/read?book=00-platform-overview");
    expect(html).not.toContain('<div class="tag-row">');
  });
});
