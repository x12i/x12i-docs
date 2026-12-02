import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assembleWebTree } from "./assemble-web.js";
import { checkPackageCompleteness } from "./check-package.js";
import { bumpDocifyPackages, DOCIFY_PUBLISH_ORDER } from "./release.js";
import { waitForServer } from "./serve-site.js";

describe("assembleWebTree", () => {
  it("copies the bundle and overlays kept public HTML only", () => {
    const root = mkdtempSync(join(tmpdir(), "docify-assemble-"));
    const bundle = join(root, "bundle");
    const web = join(root, "web");
    const pub = join(root, "public");
    mkdirSync(bundle, { recursive: true });
    mkdirSync(pub, { recursive: true });
    writeFileSync(join(bundle, "index.html"), "<html>generated</html>");
    writeFileSync(join(bundle, "catalog.json"), "{}");
    writeFileSync(join(pub, "app.js"), "1");
    writeFileSync(join(pub, "index.html"), "<html>public</html>");
    writeFileSync(join(pub, "read.html"), "<html>reader</html>");

    const result = assembleWebTree({
      bundleDir: bundle,
      webOut: web,
      publicDir: pub,
    });

    expect(result.copied).toContain("app.js");
    expect(result.copied).toContain("read.html");
    expect(result.copied).not.toContain("index.html");
    expect(readFileSync(join(web, "index.html"), "utf8")).toContain("generated");
    expect(readFileSync(join(web, "read.html"), "utf8")).toContain("reader");
  });
});

describe("checkPackageCompleteness", () => {
  it("fails when INDEX.md is missing", () => {
    const dir = mkdtempSync(join(tmpdir(), "docify-pkg-"));
    expect(checkPackageCompleteness(dir).ok).toBe(false);
  });

  it("requires downloads/library/all.md", () => {
    const dir = mkdtempSync(join(tmpdir(), "docify-pkg-lib-"));
    const agent = join(dir, "agent");
    mkdirSync(join(agent, "indexes"), { recursive: true });
    mkdirSync(join(agent, "packs", "concept", "demo"), { recursive: true });
    for (const name of [
      "agent-manifest.json",
      "INDEX.md",
      "SEARCH.json",
      "GRAPH.json",
      "GRAPH_REPORT.md",
      "search.html",
      "explore.html",
      "knowledge.json",
    ]) {
      writeFileSync(join(dir, name), "{}");
    }
    writeFileSync(join(agent, "INDEX.md"), "#");
    writeFileSync(join(agent, "SEARCH.json"), "{}");
    writeFileSync(join(agent, "GRAPH.json"), "{}");
    writeFileSync(join(agent, "GRAPH_REPORT.md"), "#");
    writeFileSync(join(agent, "indexes", "concepts.json"), "[]");
    writeFileSync(join(agent, "indexes", "guides.json"), "[]");
    writeFileSync(join(agent, "packs", "concept", "demo", "PACK.md"), "#");
    writeFileSync(join(agent, "packs", "concept", "demo", "pack.json"), "{}");
    expect(checkPackageCompleteness(dir).ok).toBe(false);
    expect(
      checkPackageCompleteness(dir).missing.some((p) =>
        p.endsWith(join("downloads", "library", "all.md")),
      ),
    ).toBe(true);
    mkdirSync(join(dir, "downloads", "library"), { recursive: true });
    writeFileSync(join(dir, "downloads", "library", "all.md"), "# all\n");
    expect(checkPackageCompleteness(dir).ok).toBe(true);
  });
});

describe("DOCIFY_PUBLISH_ORDER", () => {
  it("publishes core before export before docify before memorix-docs", () => {
    const idx = (name: string) =>
      DOCIFY_PUBLISH_ORDER.findIndex((p) => p.endsWith(name) || p.includes(`/${name}`));
    expect(idx("docify-core")).toBeLessThan(idx("docify-export"));
    expect(idx("docify-export")).toBeLessThan(
      DOCIFY_PUBLISH_ORDER.findIndex((p) => p.endsWith("/docify")),
    );
    const end = (suffix: string) =>
      DOCIFY_PUBLISH_ORDER.findIndex((p) => p.endsWith(suffix));
    expect(end("/docify-sdk")).toBeLessThan(end("/docifier-reader"));
    expect(end("/docifier-reader")).toBeLessThan(end("/docifier"));
    expect(end("/docifier")).toBeLessThan(end("/docify"));
    expect(
      DOCIFY_PUBLISH_ORDER.findIndex((p) => p.endsWith("/docify")),
    ).toBeLessThan(idx("memorix-docs"));
  });
});

describe("bumpDocifyPackages", () => {
  it("bumps patch versions for matching packages", () => {
    const root = mkdtempSync(join(tmpdir(), "docify-bump-"));
    const rel = "pkg";
    mkdirSync(join(root, rel), { recursive: true });
    writeFileSync(
      join(root, rel, "package.json"),
      JSON.stringify({ name: "@x12i/demo", version: "1.2.3" }, null, 2),
    );
    const result = bumpDocifyPackages(root, {
      kind: "patch",
      packages: [rel],
    });
    expect(result.changed[0]).toMatchObject({
      name: "@x12i/demo",
      from: "1.2.3",
      to: "1.2.4",
    });
  });
});

describe("waitForServer", () => {
  it("reports failure quickly when nothing is listening", async () => {
    const result = await waitForServer("http://127.0.0.1:1/", {
      attempts: 2,
      intervalMs: 10,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason.length).toBeGreaterThan(0);
  });
});
