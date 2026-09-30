import type {
  AgentManifest,
  Audience,
  Book,
  Catalog,
  ChapterEntry,
  Concept,
  Diagram,
  Example,
  GlossaryTerm,
  Guide,
  KnowledgeRelationship,
  Scenario,
  SearchIndex,
  SearchRecord,
  SiteConfig,
  Tutorial,
  UseCase,
  UseCasesFile,
  Visual,
  Decision,
  SampleDataset,
  UiClient,
  ApiDefinition,
  PlantUmlDiagram,
  KnowledgeGraph,
  KnowledgeGraphNode,
  KnowledgeGraphEdge,
  GraphPathStep,
} from "@x12i/docify-core";
import {
  neighborsOf as graphNeighbors,
  pathInKnowledgeGraph,
  queryKnowledgeGraph,
} from "@x12i/docify-core";

export type EbooksBundle = {
  catalog: Catalog;
  useCases: UseCasesFile;
  site: SiteConfig;
  manifest: AgentManifest;
  /** Relative path → markdown/string content embedded in the knowledge package. */
  files: Record<string, string>;
  knowledge?: {
    concepts?: Concept[];
    guides?: Guide[];
    scenarios?: Scenario[];
    decisions?: Decision[];
    glossary?: GlossaryTerm[];
    visuals?: Visual[];
    diagrams?: Diagram[];
    plantuml?: PlantUmlDiagram[];
    relationships?: KnowledgeRelationship[];
    tutorials?: Tutorial[];
    examples?: Example[];
    sampleData?: SampleDataset[];
    uiClients?: UiClient[];
    apis?: ApiDefinition[];
  };
  search?: SearchIndex;
  /** Authored knowledge graph; otherwise loaded from files.GRAPH.json. */
  graph?: KnowledgeGraph;
  productSite?: {
    features?: Array<{
      id: string;
      title: string;
      summary: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    }>;
    stories?: Array<{
      id: string;
      title: string;
      summary: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    }>;
    values?: Array<{
      id: string;
      title: string;
      summary: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    }>;
    pages?: Array<{
      id: string;
      title: string;
      route?: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    }>;
  };
};

export type ListUseCasesFilter = {
  audience?: Audience;
  tag?: string;
  q?: string;
};

export type KnowledgeFilter = {
  audience?: Audience;
  tag?: string;
  q?: string;
};

export type MarkdownResult<T> = {
  data: T;
  markdown: string;
  path?: string;
  type: string;
  version?: string;
};

export type DocsMeta = {
  product: string;
  knowledgePackage: string;
  packageVersion?: string;
  generatedAt?: string;
  platformVersion?: string;
};

export type EbooksSdk = {
  catalog: Catalog;
  useCases: UseCase[];
  site: SiteConfig;
  /** Build stamp for agents (package version + generatedAt). */
  meta(): DocsMeta;
  listUseCases(filter?: ListUseCasesFilter): UseCase[];
  getUseCase(id: string): UseCase | undefined;
  getUseCaseMarkdown(id: string): string | undefined;
  getUseCasePack(
    id: string,
    audience?: Audience,
  ): { useCase: UseCase; markdown: string } | undefined;
  listBooks(filter?: { audience?: Audience }): Book[];
  getBook(id: string): Book | undefined;
  getBookMarkdown(bookId: string, audience: Audience): string | undefined;
  getLibraryMarkdown(audience?: Audience | "all"): string | undefined;
  getChapterIndex(bookId: string, audience: Audience): ChapterEntry[] | undefined;
  getChapterMarkdown(
    bookId: string,
    audience: Audience,
    chapterSlug: string,
  ): string | undefined;
  listConcepts(filter?: KnowledgeFilter): Concept[];
  getConcept(id: string): MarkdownResult<Concept> | undefined;
  /** Guides linked from a Concept topic hub via guideIds. */
  getGuidesForConcept(conceptId: string): Guide[];
  listGuides(filter?: KnowledgeFilter): Guide[];
  getGuide(id: string): MarkdownResult<Guide> | undefined;
  /** Concepts linked from a Guide via conceptIds. */
  getConceptsForGuide(guideId: string): Concept[];
  listScenarios(filter?: KnowledgeFilter): Scenario[];
  getScenario(id: string): MarkdownResult<Scenario> | undefined;
  listDecisions(filter?: KnowledgeFilter): Decision[];
  getDecision(id: string): MarkdownResult<Decision> | undefined;
  listGlossaryTerms(): GlossaryTerm[];
  getGlossaryTerm(term: string): MarkdownResult<GlossaryTerm> | undefined;
  listVisuals(filter?: KnowledgeFilter): Visual[];
  getVisual(id: string): MarkdownResult<Visual> | undefined;
  listDiagrams(filter?: KnowledgeFilter): Diagram[];
  getDiagram(id: string): MarkdownResult<Diagram> | undefined;
  getDiagramSource(id: string): string | undefined;
  getDiagramRelationships(id: string): KnowledgeRelationship[];
  listPlantUml(filter?: KnowledgeFilter): PlantUmlDiagram[];
  getPlantUml(id: string): MarkdownResult<PlantUmlDiagram> | undefined;
  productSite: {
    features(): Array<{
      id: string;
      title: string;
      summary: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    }>;
    stories(): Array<{
      id: string;
      title: string;
      summary: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    }>;
    values(): Array<{
      id: string;
      title: string;
      summary: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    }>;
    pages(): Array<{
      id: string;
      title: string;
      route?: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    }>;
    page(id: string): {
      id: string;
      title: string;
      route?: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    } | undefined;
    feature(id: string): {
      id: string;
      title: string;
      summary: string;
      copyStatus?: string;
      source?: Array<{ kind: string; ref?: string }>;
    } | undefined;
    /** Records still needing owner review (not approved). */
    copyReview(): Array<{
      kind: string;
      id: string;
      title: string;
      copyStatus: string;
    }>;
  };
  listTutorials(filter?: KnowledgeFilter): Tutorial[];
  getTutorial(id: string): MarkdownResult<Tutorial> | undefined;
  getTutorialPack(id: string): MarkdownResult<Tutorial> | undefined;
  listExamples(filter?: KnowledgeFilter): Example[];
  getExample(id: string): MarkdownResult<Example> | undefined;
  listSampleData(): SampleDataset[];
  getSampleData(id: string): MarkdownResult<SampleDataset> | undefined;
  listUiClients(): UiClient[];
  getUiClient(id: string): MarkdownResult<UiClient> | undefined;
  listApis(): ApiDefinition[];
  getApi(id: string): MarkdownResult<ApiDefinition> | undefined;
  getRelated(id: string): KnowledgeRelationship[];
  /** Authored product knowledge graph (from GRAPH.json when present). */
  graph(): KnowledgeGraph | undefined;
  neighbors(id: string): Array<{
    edge: KnowledgeGraphEdge;
    node: KnowledgeGraphNode;
    direction: "out" | "in";
  }>;
  path(from: string, to: string): GraphPathStep[] | null;
  queryGraph(q: string, limit?: number): KnowledgeGraphNode[];
  search(query: string): { useCases: UseCase[]; books: Book[] };
  searchKnowledge(
    query: string,
    options?: { type?: string; audience?: string; limit?: number },
  ): SearchRecord[];
  manifest(): AgentManifest;
};

function matchQ(hay: string, q: string): boolean {
  return hay.toLowerCase().includes(q.toLowerCase());
}

function filterKnowledge<T extends { id: string; title?: string; summary?: string; tags?: string[]; audiences?: string[] }>(
  items: T[],
  filter: KnowledgeFilter = {},
): T[] {
  return items.filter((item) => {
    if (filter.audience && item.audiences && !item.audiences.includes(filter.audience)) {
      return false;
    }
    if (filter.tag && item.tags && !item.tags.includes(filter.tag)) return false;
    if (filter.q) {
      const blob = `${item.id} ${item.title ?? ""} ${item.summary ?? ""} ${(item.tags ?? []).join(" ")}`;
      if (!matchQ(blob, filter.q)) return false;
    }
    return true;
  });
}

export function createEbooksSdk(bundle: EbooksBundle): EbooksSdk {
  const useCases = bundle.useCases.useCases;
  const books = bundle.catalog.books;
  const k = bundle.knowledge ?? {};
  const concepts = k.concepts ?? [];
  const guides = k.guides ?? [];
  const scenarios = k.scenarios ?? [];
  const decisions = k.decisions ?? [];
  const glossary = k.glossary ?? [];
  const visuals = k.visuals ?? [];
  const diagrams = k.diagrams ?? [];
  const plantuml = k.plantuml ?? [];
  const relationships = k.relationships ?? [];
  const tutorials = k.tutorials ?? [];
  const examples = k.examples ?? [];
  const sampleData = k.sampleData ?? [];
  const uiClients = k.uiClients ?? [];
  const apis = k.apis ?? [];
  const productSite = bundle.productSite;

  const file = (rel: string | undefined) =>
    rel ? bundle.files[rel] ?? bundle.files[`/${rel}`] ?? bundle.files[`agent/${rel}`] : undefined;

  const withMd = <T extends { id: string }>(
    type: string,
    data: T | undefined,
    path?: string,
  ): MarkdownResult<T> | undefined => {
    if (!data) return undefined;
    const markdown =
      file(path) ||
      file(`agent/${type}/${data.id}.md`) ||
      file(`${type}/${data.id}.md`) ||
      "";
    return {
      data,
      markdown,
      path: path ?? `${type}/${data.id}.md`,
      type,
      version: (data as { version?: string }).version,
    };
  };

  const searchIndex: SearchIndex =
    bundle.search ??
    (() => {
      const raw = file("SEARCH.json") || file("agent/SEARCH.json");
      if (raw) return JSON.parse(raw) as SearchIndex;
      return { version: 1 as const, product: bundle.site.product, records: [] };
    })();

  const loadGraph = (): KnowledgeGraph | undefined => {
    if (bundle.graph) return bundle.graph;
    const raw = file("GRAPH.json") || file("agent/GRAPH.json");
    if (!raw) return undefined;
    try {
      return JSON.parse(raw) as KnowledgeGraph;
    } catch {
      return undefined;
    }
  };

  return {
    catalog: bundle.catalog,
    useCases,
    site: bundle.site,

    meta() {
      const m = bundle.manifest;
      return {
        product: bundle.site.product,
        knowledgePackage: bundle.site.knowledgePackage,
        packageVersion:
          m.packageVersion ?? bundle.site.packageVersion ?? undefined,
        generatedAt:
          m.generatedAt ??
          bundle.site.updatedAt ??
          searchIndex.generatedAt ??
          undefined,
        platformVersion:
          m.platformVersion ?? bundle.site.platformVersion ?? undefined,
      };
    },

    listUseCases(filter = {}) {
      return useCases.filter((uc) => {
        if (filter.audience && !uc.audiences.includes(filter.audience)) return false;
        if (filter.tag && !uc.tags.includes(filter.tag)) return false;
        if (filter.q) {
          const blob = `${uc.id} ${uc.title} ${uc.goal} ${uc.tags.join(" ")}`;
          if (!matchQ(blob, filter.q)) return false;
        }
        return true;
      });
    },

    getUseCase(id) {
      return useCases.find((u) => u.id === id);
    },

    getUseCaseMarkdown(id) {
      const entry = bundle.manifest.useCases.find((u) => u.id === id);
      return file(entry?.md) || file(`agent/use-cases/${id}.md`);
    },

    getUseCasePack(id) {
      const useCase = useCases.find((u) => u.id === id);
      const markdown = this.getUseCaseMarkdown(id);
      if (!useCase || !markdown) return undefined;
      return { useCase, markdown };
    },

    listBooks(filter = {}) {
      return books.filter((b) => {
        if (filter.audience && !b.audiences.includes(filter.audience)) return false;
        return true;
      });
    },

    getBook(id) {
      return books.find((b) => b.id === id);
    },

    getBookMarkdown(bookId, audience) {
      const entry = bundle.manifest.books.find((b) => b.id === bookId);
      return file(entry?.md[audience]);
    },

    getLibraryMarkdown(audience = "all") {
      const lib = bundle.manifest.library;
      if (!lib) {
        return file(
          audience === "all"
            ? "downloads/library/all.md"
            : `downloads/library/${audience}.md`,
        );
      }
      if (audience === "all") return file(lib.md);
      return file(lib.byAudience?.[audience]?.md);
    },

    getChapterIndex(bookId, audience) {
      const entry = bundle.manifest.books.find((b) => b.id === bookId);
      const raw = file(entry?.chapters[audience]);
      if (!raw) return undefined;
      return JSON.parse(raw) as ChapterEntry[];
    },

    getChapterMarkdown(bookId, audience, chapterSlug) {
      const md = this.getBookMarkdown(bookId, audience);
      if (!md) return undefined;
      const lines = md.replace(/\r\n/g, "\n").split("\n");
      let capturing = false;
      const out: string[] = [];
      const slugify = (s: string) =>
        s
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
      for (const line of lines) {
        const m = /^##\s+(.+?)\s*$/.exec(line);
        if (m) {
          const currentSlug = slugify(m[1]);
          capturing = currentSlug === chapterSlug;
          if (capturing) continue;
          if (out.length) break;
          continue;
        }
        if (capturing) out.push(line);
      }
      return out.length ? out.join("\n").trim() : undefined;
    },

    listConcepts(filter) {
      return filterKnowledge(concepts, filter);
    },
    getConcept(id) {
      const entry = bundle.manifest.concepts?.find((c) => c.id === id);
      return withMd("concept", concepts.find((c) => c.id === id), entry?.md);
    },
    getGuidesForConcept(conceptId) {
      const c = concepts.find((x) => x.id === conceptId);
      if (!c?.guideIds?.length) return [];
      return c.guideIds
        .map((gid) => guides.find((g) => g.id === gid))
        .filter((g): g is Guide => Boolean(g));
    },

    listGuides(filter) {
      return filterKnowledge(guides, filter);
    },
    getGuide(id) {
      const entry = bundle.manifest.guides?.find((c) => c.id === id);
      return withMd("guide", guides.find((c) => c.id === id), entry?.md);
    },
    getConceptsForGuide(guideId) {
      const g = guides.find((x) => x.id === guideId);
      if (!g?.conceptIds?.length) return [];
      return g.conceptIds
        .map((cid) => concepts.find((c) => c.id === cid))
        .filter((c): c is Concept => Boolean(c));
    },

    listScenarios(filter) {
      return filterKnowledge(scenarios, filter);
    },
    getScenario(id) {
      const entry = bundle.manifest.scenarios?.find((c) => c.id === id);
      return withMd("scenario", scenarios.find((c) => c.id === id), entry?.md);
    },

    listDecisions(filter) {
      return filterKnowledge(decisions, filter);
    },
    getDecision(id) {
      const entry = bundle.manifest.decisions?.find((c) => c.id === id);
      return withMd("decision", decisions.find((c) => c.id === id), entry?.md);
    },

    listGlossaryTerms() {
      return glossary;
    },
    getGlossaryTerm(term) {
      const t = glossary.find(
        (g) =>
          g.id === term ||
          g.term.toLowerCase() === term.toLowerCase() ||
          g.aliases.some((a) => a.toLowerCase() === term.toLowerCase()),
      );
      const entry = bundle.manifest.glossary?.find((c) => c.id === t?.id);
      return withMd("glossary", t, entry?.md);
    },

    listVisuals(filter) {
      return filterKnowledge(
        visuals.map((v) => ({
          ...v,
          title: v.caption,
          summary: v.whyItMatters,
          tags: [],
          audiences: [] as Audience[],
        })),
        filter,
      ) as unknown as Visual[];
    },
    getVisual(id) {
      const entry = bundle.manifest.visuals?.find((c) => c.id === id);
      return withMd("visual", visuals.find((c) => c.id === id), entry?.md);
    },

    listDiagrams(filter) {
      return filterKnowledge(diagrams, filter);
    },
    getDiagram(id) {
      const entry = bundle.manifest.diagrams?.find((c) => c.id === id);
      return withMd("diagram", diagrams.find((c) => c.id === id), entry?.md);
    },
    getDiagramSource(id) {
      const entry = bundle.manifest.diagrams?.find((c) => c.id === id);
      if (entry?.source) return file(entry.source) || file(`agent/${entry.source}`);
      const d = diagrams.find((x) => x.id === id);
      if (d?.mermaid) return d.mermaid;
      const p = plantuml.find((x) => x.id === id);
      return p?.code;
    },
    listPlantUml(filter?: { tag?: string; audience?: Audience; q?: string }) {
      return filterKnowledge(
        plantuml.map((p) => ({
          ...p,
          audiences: p.audiences || [],
          tags: p.tags || [],
        })),
        filter,
      ) as unknown as PlantUmlDiagram[];
    },
    getPlantUml(id: string) {
      const entry = bundle.manifest.diagrams?.find((c) => c.id === id);
      return withMd("diagram", plantuml.find((c) => c.id === id), entry?.md);
    },
    getDiagramRelationships(id) {
      return relationships.filter((r) => r.from === id || r.to === id);
    },

    productSite: {
      features() {
        return productSite?.features ?? [];
      },
      stories() {
        return productSite?.stories ?? [];
      },
      values() {
        return productSite?.values ?? [];
      },
      pages() {
        return productSite?.pages ?? [];
      },
      page(id: string) {
        return (productSite?.pages ?? []).find((p) => p.id === id);
      },
      feature(id: string) {
        return (productSite?.features ?? []).find((f) => f.id === id);
      },
      copyReview() {
        const out: Array<{
          kind: string;
          id: string;
          title: string;
          copyStatus: string;
        }> = [];
        const push = (
          kind: string,
          items: Array<{
            id: string;
            title: string;
            copyStatus?: string;
          }>,
        ) => {
          for (const item of items) {
            const status = item.copyStatus ?? "derived";
            if (status !== "approved") {
              out.push({
                kind,
                id: item.id,
                title: item.title,
                copyStatus: status,
              });
            }
          }
        };
        push("features", productSite?.features ?? []);
        push("stories", productSite?.stories ?? []);
        push("values", productSite?.values ?? []);
        push(
          "pages",
          (productSite?.pages ?? []).map((p) => ({
            id: p.id,
            title: p.title,
            copyStatus: p.copyStatus,
          })),
        );
        return out;
      },
    },

    listTutorials(filter) {
      return filterKnowledge(tutorials, filter);
    },
    getTutorial(id) {
      const entry = bundle.manifest.tutorials?.find((c) => c.id === id);
      return withMd("tutorial", tutorials.find((c) => c.id === id), entry?.md);
    },
    getTutorialPack(id) {
      return this.getTutorial(id);
    },

    listExamples(filter) {
      return filterKnowledge(
        examples.map((e) => ({
          ...e,
          summary: e.purpose,
          tags: [],
        })),
        filter,
      ) as unknown as Example[];
    },
    getExample(id) {
      const entry = bundle.manifest.examples?.find((c) => c.id === id);
      return withMd("example", examples.find((c) => c.id === id), entry?.md);
    },

    listSampleData() {
      return sampleData;
    },
    getSampleData(id) {
      const entry = bundle.manifest.sampleData?.find((c) => c.id === id);
      return withMd(
        "sample-data",
        sampleData.find((c) => c.id === id),
        entry?.md,
      );
    },

    listUiClients() {
      return uiClients;
    },
    getUiClient(id) {
      const entry = bundle.manifest.uiClients?.find((c) => c.id === id);
      return withMd("ui/clients", uiClients.find((c) => c.id === id), entry?.md);
    },

    listApis() {
      return apis;
    },
    getApi(id) {
      const entry = bundle.manifest.apis?.find((c) => c.id === id);
      return withMd("apis", apis.find((c) => c.id === id), entry?.md);
    },

    getRelated(id) {
      return relationships.filter((r) => r.from === id || r.to === id);
    },

    graph() {
      return loadGraph();
    },

    neighbors(id) {
      const g = loadGraph();
      if (!g) return [];
      return graphNeighbors(g, id);
    },

    path(from, to) {
      const g = loadGraph();
      if (!g) return null;
      return pathInKnowledgeGraph(g, from, to);
    },

    queryGraph(q, limit = 25) {
      const g = loadGraph();
      if (!g) return [];
      return queryKnowledgeGraph(g, q, limit);
    },

    search(query) {
      return {
        useCases: this.listUseCases({ q: query }),
        books: books.filter((b) =>
          matchQ(`${b.id} ${b.title} ${b.blurb} ${b.tags.join(" ")}`, query),
        ),
      };
    },

    searchKnowledge(query, options = {}) {
      const q = query.trim().toLowerCase();
      let records = searchIndex.records;
      if (options.type) records = records.filter((r) => r.type === options.type);
      if (options.audience) {
        records = records.filter((r) => r.audiences.includes(options.audience!));
      }
      if (q) {
        records = records.filter((r) =>
          matchQ(
            `${r.id} ${r.title} ${r.summary} ${r.aliases.join(" ")} ${r.tags.join(" ")} ${r.goals.join(" ")}`,
            q,
          ),
        );
      }
      return records.slice(0, options.limit ?? 50);
    },

    manifest() {
      return bundle.manifest;
    },
  };
}

/** Alias preferred by the accessibility FR. */
export const createDocifySdk = createEbooksSdk;
