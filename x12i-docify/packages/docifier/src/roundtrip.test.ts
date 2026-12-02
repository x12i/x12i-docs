import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createDocifierReader,
  openCenter,
  projectInstallPath,
  writeInstallFile,
} from "@x12i/docifier-reader";
import { catalogNodeId } from "./catalog.js";
import type { PushBundleInput } from "./persist.js";
import { createDocifierWriter } from "./writer.js";

function fixture(slug: string, name: string, version: string, title: string): PushBundleInput {
  const base = {
    slug,
    name,
    version,
    product: slug,
    generatedAt: "2026-10-01T00:00:00.000Z",
    graphId: "docify",
    catalog: { roles: [], families: [], books: [] },
    useCases: { useCases: [] },
    site: {
      product: slug,
      brand: slug,
      brandAccent: "docs",
      siteUrl: `https://docs.${slug}.example`,
      knowledgePackage: name,
      packageVersion: version,
      updatedAt: "2026-10-01T00:00:00.000Z",
    },
    manifest: {
      version: 1 as const,
      product: slug,
      site: `https://docs.${slug}.example`,
      knowledgePackage: name,
      packageVersion: version,
      generatedAt: "2026-10-01T00:00:00.000Z",
      platformVersion: "1.0.0",
      roles: [],
      books: [],
      useCases: [],
    },
    knowledge: {
      concepts: [
        {
          id: "revisions",
          type: "concept" as const,
          title,
          summary: `${title} summary`,
          why: "because",
          guideIds: ["how"],
        },
      ],
      guides: [
        {
          id: "how",
          type: "guide" as const,
          title: `How ${title}`,
          summary: "steps",
          outcome: "done",
          steps: [{ title: "Do", body: "Act" }],
          conceptIds: ["revisions"],
        },
      ],
    },
    search: {
      version: 1 as const,
      product: slug,
      records: [
        {
          id: "revisions",
          type: "concept",
          title,
          summary: `${title} summary`,
          aliases: [],
          audiences: [],
          tags: ["center"],
          goals: [],
          path: "concept/revisions.md",
        },
      ],
    },
    graph: {
      version: 1 as const,
      product: slug,
      generatedAt: "2026-10-01T00:00:00.000Z",
      provenance: "authored" as const,
      nodes: [
        { id: "revisions", type: "concept" as const, title, summary: `${title} summary`, degree: 1 },
        { id: "how", type: "guide" as const, title: `How ${title}`, summary: "steps", degree: 1 },
      ],
      edges: [{ id: "e1", type: "related", from: "revisions", to: "how", source: "authored" as const }],
      stats: {
        nodeCount: 2,
        edgeCount: 1,
        orphanCount: 0,
        incompleteTopicHubs: 0,
        communityCount: 1,
        godNodes: [],
        oneWayRelated: [],
      },
    },
    files: {
      "concept/revisions.md": `# ${title}\n\nBody for ${slug} ${version}.\n`,
    },
  };
  return base as unknown as PushBundleInput;
}

describe("center round trip", () => {
  it("pushes two packages and resolves project pins ahead of global pins", async () => {
    const root = mkdtempSync(join(tmpdir(), "docifier-center-"));
    const project = join(root, "app");
    const home = join(root, "home");
    const session = await openCenter({
      local: {
        sqlitePath: join(root, "center.db"),
        storageDir: join(root, "blobs"),
      },
    });
    const writer = await createDocifierWriter({ session });
    await writer.pushBundle(fixture("memorix", "@x12i/memorix-docs", "1.0.0", "Revisions v1"));
    await writer.pushBundle(fixture("memorix", "@x12i/memorix-docs", "1.2.0", "Revisions v2"));
    await writer.pushBundle(fixture("opx", "@x12i/opx-docs", "1.0.0", "OpX revisions"));

    const all = await createDocifierReader({ session, scope: "all", cwd: project, homeDir: home });
    const listed = await all.packages();
    expect(listed.map((item) => `${item.slug}@${item.version}`).sort()).toEqual([
      "memorix@1.2.0",
      "opx@1.0.0",
    ]);
    const latest = await all.use("memorix");
    expect(latest.meta().packageVersion).toBe("1.2.0");
    expect(latest.getConcept("revisions")?.markdown).toContain("Body for memorix 1.2.0");
    expect((await all.search("center")).map((hit) => hit.slug).sort()).toEqual(["memorix", "opx"]);

    const conceptId = catalogNodeId("concept", "memorix", "revisions");
    const guideId = catalogNodeId("guide", "memorix", "how");
    const neighbors = await all.neighbors(conceptId);
    expect(neighbors.map((node) => node.id)).toContain(guideId);
    const found = await all.path(catalogNodeId("knowledge-package", "memorix", "memorix"), guideId);
    expect(found.found).toBe(true);
    await all.close();

    writeInstallFile(projectInstallPath(project), [
      { name: "@x12i/memorix-docs", slug: "memorix", version: "1.0.0" },
    ]);
    writeInstallFile(join(home, ".docifier", "packages.json"), [
      { name: "@x12i/opx-docs", slug: "opx", version: "1.0.0" },
    ]);

    const projectReader = await createDocifierReader({
      session,
      scope: "project",
      cwd: project,
      homeDir: home,
    });
    expect((await projectReader.packages()).map((item) => item.version)).toEqual(["1.0.0"]);
    expect((await projectReader.use("@x12i/memorix-docs")).getConcept("revisions")?.markdown).toContain(
      "Body for memorix 1.0.0",
    );
    expect(await projectReader.search("center")).toHaveLength(1);
    await projectReader.close();

    const globalReader = await createDocifierReader({
      session,
      scope: "global",
      cwd: project,
      homeDir: home,
    });
    expect((await globalReader.packages()).map((item) => item.slug)).toEqual(["opx"]);
    await globalReader.close();
    await writer.close();
    await session.close();
  });
});
