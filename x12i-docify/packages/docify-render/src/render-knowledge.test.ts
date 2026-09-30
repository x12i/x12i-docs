import { describe, expect, it } from "vitest";
import { renderConceptPageHtml } from "./render-knowledge.js";
import { SERVE_GUARD_MARKER } from "./serve-notice.js";

const site = {
  product: "memorix",
  brand: "memorix · docs",
  brandAccent: "docs",
  siteUrl: "https://docs.memorix.x12i.com",
  knowledgePackage: "@x12i/memorix-docs",
  footer: "docs.memorix.x12i.com",
  accent: "oklch(55% 0.15 260)",
  accentAlt: "oklch(60% 0.15 40)",
  nav: [
    { label: "Getting started", href: "/getting-started" },
    { label: "Search", href: "/search" },
    { label: "Catalog", href: "/catalog" },
  ],
};

const concept = {
  type: "concept" as const,
  id: "record-revisions",
  title: "Record revisions",
  summary: "Writes carry an expected revision.",
  why: "Preserves newer data.",
};

describe("knowledge page shell", () => {
  it("does not repeat an authored nav entry", () => {
    const html = renderConceptPageHtml(site, concept);
    expect(html.match(/href="\/search"/g)).toHaveLength(1);
  });

  it("adds knowledge nav entries the product did not author", () => {
    const html = renderConceptPageHtml(site, concept);
    expect(html).toContain('href="/explore"');
    expect(html).toContain('href="/agents"');
  });

  it("carries the file:// serve notice", () => {
    const html = renderConceptPageHtml(site, concept);
    expect(html).toContain(SERVE_GUARD_MARKER);
  });
});
