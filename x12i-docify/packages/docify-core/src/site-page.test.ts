import { describe, expect, it } from "vitest";
import {
  parseSitePageMarkdown,
  splitFrontMatter,
} from "./load.js";
import { SequencesFileSchema, SitePageSchema } from "./schema.js";

describe("site page front-matter", () => {
  it("parses product-home YAML", () => {
    const md = `---
page: product-home
route: /
title: Product
hero:
  kicker: Descriptor-driven
  headline: One format. One service.
  lead: A short lead.
  ctas:
    - label: Choose your path
      href: /docs
      variant: primary
sections:
  - type: trust
    items:
      - Frozen record format
  - type: capabilities
    title: The platform
    cells:
      - title: Format
        body: One envelope.
        href: /books/00-platform-overview
  - type: featured
    title: From the library
    bookIds:
      - 00-platform-overview
---

Optional prose body.
`;
    const { page, body } = parseSitePageMarkdown(md);
    expect(page.page).toBe("product-home");
    expect(page.route).toBe("/");
    expect(page.hero?.headline).toContain("One format");
    expect(page.sections).toHaveLength(3);
    expect(body.trim()).toBe("Optional prose body.");
  });

  it("parses product-home YAML with CRLF line endings (Windows)", () => {
    const md = [
      "---",
      "page: product-home",
      "route: /",
      "title: Product",
      "hero:",
      "  kicker: Descriptor-driven",
      "  headline: One format. One service.",
      "  lead: A short lead.",
      "  ctas:",
      "    - label: Choose your path",
      "      href: /docs",
      "      variant: primary",
      "sections:",
      "  - type: trust",
      "    items:",
      "      - Frozen record format",
      "---",
      "",
      "Optional prose body.",
      "",
    ].join("\r\n");
    const { page } = parseSitePageMarkdown(md);
    expect(page.page).toBe("product-home");
    expect(page.hero?.ctas?.[0]?.variant).toBe("primary");
  });

  it("rejects capability cells without href", () => {
    expect(() =>
      SitePageSchema.parse({
        page: "product-home",
        route: "/",
        title: "Product",
        sections: [
          {
            type: "capabilities",
            cells: [{ title: "Format", body: "One envelope." }],
          },
        ],
      }),
    ).toThrow();
  });

  it("rejects unknown page kinds", () => {
    expect(() =>
      SitePageSchema.parse({
        page: "marketing-blog",
        route: "/blog",
        title: "Blog",
      }),
    ).toThrow();
  });

  it("splitFrontMatter returns empty data without fence", () => {
    const { data, body } = splitFrontMatter("# Hello\n\nWorld");
    expect(data).toEqual({});
    expect(body.startsWith("# Hello")).toBe(true);
  });

  it("parses journey page kind and tutorials + install-why sections", () => {
    const page = SitePageSchema.parse({
      page: "journey",
      route: "/journey",
      title: "Journey",
      sections: [
        {
          type: "tutorials",
          bookId: "06-getting-started-and-tutorials",
          audience: "developers",
        },
        {
          type: "install",
          why: ["Versioned knowledge for agents"],
          when: "Wiring an agent",
          notFor: "Production dependencies",
        },
      ],
    });
    expect(page.page).toBe("journey");
    expect(page.sections).toHaveLength(2);
  });
});

describe("sequences file", () => {
  it("parses a valid sequences file", () => {
    const parsed = SequencesFileSchema.parse({
      sequences: [
        {
          id: "start-path",
          title: "The start path",
          lead: "Do these in order.",
          steps: [
            {
              id: "scope",
              label: "Set scope",
              required: true,
              links: [
                {
                  bookId: "00-platform-overview",
                  audience: "developers",
                  chapters: ["the-central-idea"],
                },
              ],
            },
            {
              id: "deepen",
              label: "Go deeper",
              required: false,
              audience: "builders",
              links: [
                {
                  bookId: "00-platform-overview",
                  audience: "builders",
                  chapters: ["the-central-idea"],
                  label: "Central idea",
                },
              ],
            },
          ],
        },
      ],
    });
    expect(parsed.sequences[0]!.steps).toHaveLength(2);
    expect(parsed.sequences[0]!.steps[0]!.required).toBe(true);
    expect(parsed.sequences[0]!.steps[1]!.required).toBe(false);
  });

  it("rejects a step without links", () => {
    expect(() =>
      SequencesFileSchema.parse({
        sequences: [
          {
            id: "bad",
            title: "Bad",
            steps: [{ id: "s", label: "Step", links: [] }],
          },
        ],
      }),
    ).toThrow();
  });
});
