import { describe, expect, it } from "vitest";
import { enhanceCalloutBlockquotes, renderBookHtml } from "./md-to-casefile.js";

describe("enhanceCalloutBlockquotes", () => {
  it("maps Tip blockquotes to .box.-tip", () => {
    const out = enhanceCalloutBlockquotes(
      "<blockquote><p>Tip: Prefer HTTP from remote hosts.</p></blockquote>",
    );
    expect(out).toContain('class="box -tip"');
    expect(out).toContain('<span class="stamp">TIP</span>');
    expect(out).toContain("Prefer HTTP from remote hosts.");
    expect(out).not.toContain("<blockquote>");
  });

  it("leaves ordinary blockquotes alone", () => {
    const src = "<blockquote><p>Just a quote.</p></blockquote>";
    expect(enhanceCalloutBlockquotes(src)).toBe(src);
  });
});

describe("renderBookHtml", () => {
  it("wraps chapters in book-shell with tab chrome", async () => {
    const { html } = await renderBookHtml("# Hello\n\nBody.\n", {
      title: "Test",
      kicker: "RUNTIME",
      color: "#16324f",
    });
    expect(html).toContain('class="book-document"');
    expect(html).toContain('class="book-shell"');
    expect(html).toContain('class="chapter-tab"');
    expect(html).toContain('class="chapter-header"');
    expect(html).toContain("media=\"screen\"");
  });
});
