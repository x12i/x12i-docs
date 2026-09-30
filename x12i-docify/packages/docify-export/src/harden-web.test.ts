import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { injectServeGuard, verifyWebAssets } from "./harden-web.js";
import { SERVE_GUARD_MARKER } from "@x12i/docify-render";

/** A built web tree as the product build produces it: guard already injected. */
function fixture(): string {
  const dir = mkdtempSync(join(tmpdir(), "docify-web-"));
  mkdirSync(join(dir, "assets"), { recursive: true });
  writeFileSync(join(dir, "assets", "site.css"), "body{color:red}");
  writeFileSync(join(dir, "app.js"), "console.log(1)");
  writeFileSync(
    join(dir, "index.html"),
    `<html><head><link rel="stylesheet" href="/assets/site.css"></head><body><script src="/app.js"></script></body></html>`,
  );
  injectServeGuard(dir);
  return dir;
}

describe("verifyWebAssets", () => {
  it("passes when every referenced asset exists", () => {
    const report = verifyWebAssets(fixture());
    expect(report.ok).toBe(true);
    expect(report.pages).toBe(1);
    expect(report.assets).toContain("/assets/site.css");
    expect(report.assets).toContain("/app.js");
  });

  it("fails when a stylesheet is missing", () => {
    const dir = fixture();
    writeFileSync(
      join(dir, "index.html"),
      `<html><head><link rel="stylesheet" href="/assets/extras.css"></head><body></body></html>`,
    );
    injectServeGuard(dir);
    const report = verifyWebAssets(dir);
    expect(report.ok).toBe(false);
    expect(report.issues[0]).toMatchObject({
      ref: "/assets/extras.css",
      kind: "style",
      reason: "missing",
    });
  });

  it("fails when a script is emitted but empty", () => {
    const dir = fixture();
    writeFileSync(join(dir, "app.js"), "");
    const report = verifyWebAssets(dir);
    expect(report.ok).toBe(false);
    expect(report.issues.map((i) => i.reason)).toContain("empty");
  });

  it("fails when a root-absolute page is missing the serve notice", () => {
    const dir = fixture();
    writeFileSync(
      join(dir, "extra.html"),
      `<html><head><link rel="stylesheet" href="/assets/site.css"></head><body></body></html>`,
    );
    const report = verifyWebAssets(dir);
    expect(report.ok).toBe(false);
    expect(report.unguarded).toEqual(["extra.html"]);
  });

  it("reports a missing image as a warning, not a failure", () => {
    const dir = fixture();
    writeFileSync(
      join(dir, "index.html"),
      `<html><head><link rel="stylesheet" href="/assets/site.css"></head><body><img src="/screenshots/x.png"></body></html>`,
    );
    injectServeGuard(dir);
    const report = verifyWebAssets(dir);
    expect(report.ok).toBe(true);
    expect(report.issues).toEqual([]);
    expect(report.warnings[0]).toMatchObject({ kind: "image", reason: "missing" });
  });

  it("ignores external and inline references", () => {
    const dir = fixture();
    writeFileSync(
      join(dir, "index.html"),
      `<html><head><link rel="stylesheet" href="https://fonts.example/x.css"><link rel="stylesheet" href="/assets/site.css"></head><body><a href="#top">t</a></body></html>`,
    );
    injectServeGuard(dir);
    const report = verifyWebAssets(dir);
    expect(report.ok).toBe(true);
    expect(report.assets).toEqual(["/assets/site.css"]);
  });
});

describe("injectServeGuard", () => {
  it("adds the guard once per page", () => {
    const dir = mkdtempSync(join(tmpdir(), "docify-guard-"));
    writeFileSync(
      join(dir, "index.html"),
      `<html><head><link rel="stylesheet" href="/assets/site.css"></head><body></body></html>`,
    );

    const first = injectServeGuard(dir);
    expect(first.injected).toEqual(["index.html"]);
    expect(readFileSync(join(dir, "index.html"), "utf8")).toContain(SERVE_GUARD_MARKER);

    const second = injectServeGuard(dir);
    expect(second.injected).toEqual([]);
    expect(second.skipped).toEqual(["index.html"]);
  });

  it("restamps a render-time guard with the product serve context", () => {
    const dir = mkdtempSync(join(tmpdir(), "docify-guard-stamp-"));
    writeFileSync(
      join(dir, "index.html"),
      `<html><head><link rel="stylesheet" href="/assets/site.css"></head><body></body></html>`,
    );
    injectServeGuard(dir);
    expect(readFileSync(join(dir, "index.html"), "utf8")).not.toContain("memorix-docs");

    injectServeGuard(dir, { serveCommand: "npm run docs", projectDir: "memorix-docs" });
    const html = readFileSync(join(dir, "index.html"), "utf8");
    expect(html).toContain("memorix-docs");
    expect(html.match(new RegExp(SERVE_GUARD_MARKER, "g"))).toHaveLength(1);
  });

  it("leaves pages with only relative assets alone", () => {
    const dir = mkdtempSync(join(tmpdir(), "docify-guard-rel-"));
    writeFileSync(
      join(dir, "book.html"),
      `<html><head><link rel="stylesheet" href="../../assets/book.css"></head><body></body></html>`,
    );
    const result = injectServeGuard(dir);
    expect(result.injected).toEqual([]);
    expect(result.skipped).toEqual(["book.html"]);
  });

  it("keeps the page valid and leaves assets resolvable", () => {
    const dir = fixture();
    const html = readFileSync(join(dir, "index.html"), "utf8");
    expect(html).toContain("</head>");
    expect(html).toContain("Serve this site to view it");
    expect(verifyWebAssets(dir).ok).toBe(true);
  });
});
