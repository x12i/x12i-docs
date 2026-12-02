import { describe, expect, it } from "vitest";
import {
  ConceptSchema,
  DiagramSchema,
  GuideSchema,
  ScenarioSchema,
  DocifyConfigSchema,
  resolvePublishHostname,
  defineConcepts,
  defineDiagrams,
  validateDocifyLibrary,
} from "./index.js";

describe("knowledge schemas", () => {
  it("parses a concept with why and mental model", () => {
    const c = ConceptSchema.parse({
      id: "explicit-install",
      title: "Explicit metadata installation",
      summary: "Installation is deliberate.",
      problem: "Auto-install would surprise operators.",
      why: "Reviewable, deterministic, reversible.",
      mentalModel: "Treat packs like deployments.",
      audiences: ["builders"],
    });
    expect(c.why).toContain("Reviewable");
  });

  it("requires diagram textAlternative", () => {
    expect(() =>
      DiagramSchema.parse({
        id: "flow-1",
        type: "flow",
        title: "Flow",
        summary: "S",
        why: "W",
        howToRead: "Left to right",
        nodes: [{ id: "a", label: "A" }],
        edges: [],
      }),
    ).toThrow();
  });

  it("parses guide confirmation boundary", () => {
    const g = GuideSchema.parse({
      id: "install-pack",
      title: "Install pack",
      summary: "Validate then install.",
      why: "Keeps runtime stable.",
      confirmationRequired: true,
      invariants: ["Proposals never auto-install"],
      steps: [{ id: "confirm", title: "Confirm install", confirmationRequired: true }],
    });
    expect(g.confirmationRequired).toBe(true);
  });

  it("parses scenario paths", () => {
    const s = ScenarioSchema.parse({
      id: "revision-conflict",
      title: "Stale revision",
      summary: "Write rejected.",
      situation: "PATCH returned 409",
      decisionQuestion: "Retry or escalate?",
      paths: [
        {
          id: "retry",
          label: "Reload and retry",
          when: "Meaning unchanged",
          guideIds: ["retry-revision"],
        },
      ],
    });
    expect(s.paths).toHaveLength(1);
  });

  it("resolves publish hostname", () => {
    const cfg = DocifyConfigSchema.parse({
      product: { name: "Memorix", slug: "memorix" },
      content: { root: "memorix-docs" },
      build: { outputDir: "memorix-docs/dist/web" },
      publish: {
        provider: "cloudflare-pages",
        projectName: "memorix",
        hostname: { prefix: "docs", name: "memorix", domain: "x12i.com" },
      },
    });
    expect(resolvePublishHostname(cfg.publish!)).toBe("docs.memorix.x12i.com");
  });

  it("accepts adoptExistingProject on publish config", () => {
    const cfg = DocifyConfigSchema.parse({
      product: { name: "AI Profiles", slug: "ai-profiles" },
      content: { root: "." },
      build: { outputDir: "dist/web" },
      publish: {
        provider: "cloudflare-pages",
        projectName: "ai-profiles-docs",
        adoptExistingProject: true,
        hostname: {
          prefix: "docs",
          name: "ai-profiles",
          domain: "x12i.com",
        },
      },
    });
    expect(cfg.publish?.adoptExistingProject).toBe(true);
  });

  it("accepts an optional center block without credentials", () => {
    const cfg = DocifyConfigSchema.parse({
      product: { name: "Memorix", slug: "memorix" },
      content: { root: "memorix-docs" },
      build: { outputDir: "memorix-docs/dist/web" },
      center: { package: "@x12i/memorix-docs", slug: "memorix" },
    });
    expect(cfg.center).toEqual({ package: "@x12i/memorix-docs", slug: "memorix" });
    expect(cfg.publish).toBeUndefined();
  });

  it("defineConcepts validates", () => {
    const file = defineConcepts({
      concepts: [
        {
          id: "scope",
          title: "Scope",
          summary: "Org and agent isolation.",
          why: "Prevents cross-tenant writes.",
        },
      ],
    });
    expect(file.concepts[0].id).toBe("scope");
  });

  it("validateDocifyLibrary catches diagram edge errors", () => {
    const diagrams = defineDiagrams({
      diagrams: [
        {
          id: "bad",
          type: "flow",
          title: "Bad",
          summary: "S",
          why: "W",
          howToRead: "Read left to right",
          textAlternative: "A then B",
          nodes: [{ id: "a", label: "A" }],
          edges: [{ from: "a", to: "missing" }],
        },
      ],
    });
    const result = validateDocifyLibrary({
      catalog: {
        roles: [
          {
            id: "developers",
            label: "Dev",
            tagline: "t",
            description: "d",
          },
        ],
        families: [
          { id: "f", name: "F", tagline: "t", description: "d", color: "#000" },
        ],
        books: [
          {
            id: "b1",
            familyId: "f",
            audiences: ["developers"],
            kicker: "K",
            title: "Book",
            blurb: "Blurb",
            color: "#000",
            dir: "00-book",
          },
        ],
      },
      useCases: {
        useCases: [
          {
            id: "uc1",
            title: "UC",
            goal: "Goal",
            audiences: ["developers"],
            path: [
              {
                bookId: "b1",
                audience: "developers",
                chapters: ["intro"],
              },
            ],
          },
        ],
      },
      knowledge: {
        concepts: [],
        guides: [],
        scenarios: [],
        decisions: [],
        glossary: [],
        visuals: [],
        diagrams: diagrams.diagrams,
        relationships: [],
        uiClients: [],
        apis: [],
        examples: [],
        sampleData: [],
        tutorials: [],
        snippets: [],
        markdownBodies: {},
      },
    });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.code === "diagram-edge-to")).toBe(true);
  });
});
