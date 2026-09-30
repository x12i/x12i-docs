import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { loadJsonFile, splitFrontMatter } from "./load.js";
import {
  ApisFileSchema,
  ConceptSchema,
  ConceptsFileSchema,
  DecisionSchema,
  DecisionsFileSchema,
  DiagramsFileSchema,
  DocifyConfigSchema,
  ExamplesFileSchema,
  GlossaryFileSchema,
  GuideSchema,
  GuidesFileSchema,
  PlantUmlSchema,
  RelationshipsFileSchema,
  SampleDataFileSchema,
  ScenarioSchema,
  ScenariosFileSchema,
  SnippetsFileSchema,
  TutorialsFileSchema,
  UiClientsFileSchema,
  VisualsFileSchema,
  type ApisFile,
  type Concept,
  type ConceptsFile,
  type Decision,
  type DecisionsFile,
  type Diagram,
  type DiagramsFile,
  type DocifyConfig,
  type Example,
  type ExamplesFile,
  type GlossaryFile,
  type GlossaryTerm,
  type Guide,
  type GuidesFile,
  type PlantUmlDiagram,
  type RelationshipsFile,
  type SampleDataFile,
  type SampleDataset,
  type Scenario,
  type ScenariosFile,
  type SnippetsFile,
  type Tutorial,
  type TutorialsFile,
  type UiClientsFile,
  type Visual,
  type VisualsFile,
} from "./knowledge-schema.js";

function optionalJson<T>(
  path: string,
  parse: (data: unknown) => T,
  empty: T,
): T {
  if (!existsSync(path)) return empty;
  return loadJsonFile(path, parse);
}

export function loadConcepts(path: string): ConceptsFile {
  return optionalJson(path, (d) => ConceptsFileSchema.parse(d), { concepts: [] });
}

export function loadGuides(path: string): GuidesFile {
  return optionalJson(path, (d) => GuidesFileSchema.parse(d), { guides: [] });
}

export function loadScenarios(path: string): ScenariosFile {
  return optionalJson(path, (d) => ScenariosFileSchema.parse(d), {
    scenarios: [],
  });
}

export function loadDecisions(path: string): DecisionsFile {
  return optionalJson(path, (d) => DecisionsFileSchema.parse(d), {
    decisions: [],
  });
}

export function loadGlossary(path: string): GlossaryFile {
  return optionalJson(path, (d) => GlossaryFileSchema.parse(d), { terms: [] });
}

export function loadVisuals(path: string): VisualsFile {
  return optionalJson(path, (d) => VisualsFileSchema.parse(d), { visuals: [] });
}

export function loadDiagrams(path: string): DiagramsFile {
  return optionalJson(path, (d) => DiagramsFileSchema.parse(d), {
    diagrams: [],
  });
}

export function loadRelationships(path: string): RelationshipsFile {
  return optionalJson(path, (d) => RelationshipsFileSchema.parse(d), {
    relationships: [],
  });
}

export function loadUiClients(path: string): UiClientsFile {
  return optionalJson(path, (d) => UiClientsFileSchema.parse(d), {
    clients: [],
  });
}

export function loadApis(path: string): ApisFile {
  return optionalJson(path, (d) => ApisFileSchema.parse(d), { apis: [] });
}

export function loadExamples(path: string): ExamplesFile {
  return optionalJson(path, (d) => ExamplesFileSchema.parse(d), {
    examples: [],
  });
}

export function loadSampleData(path: string): SampleDataFile {
  return optionalJson(path, (d) => SampleDataFileSchema.parse(d), {
    datasets: [],
  });
}

export function loadTutorials(path: string): TutorialsFile {
  return optionalJson(path, (d) => TutorialsFileSchema.parse(d), {
    tutorials: [],
  });
}

export function loadSnippets(path: string): SnippetsFile {
  return optionalJson(path, (d) => SnippetsFileSchema.parse(d), {
    snippets: [],
  });
}

export function loadDocifyConfig(path: string): DocifyConfig {
  return loadJsonFile(path, (d) => DocifyConfigSchema.parse(d));
}

export type MarkdownKnowledgeItem = {
  id: string;
  type: string;
  data: Record<string, unknown>;
  body: string;
  sourcePath: string;
};

/** Load Markdown files with YAML front matter from a directory (non-recursive). */
export function loadMarkdownKnowledgeDir(
  dir: string,
  expectedType?: string,
): MarkdownKnowledgeItem[] {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const items: MarkdownKnowledgeItem[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".md")) continue;
    if (name.includes("template")) continue;
    const sourcePath = join(dir, name);
    const raw = readFileSync(sourcePath, "utf8");
    const { data, body } = splitFrontMatter(raw);
    const id = String(data.id ?? name.replace(/\.md$/, ""));
    const type = String(data.type ?? expectedType ?? "unknown");
    if (expectedType && type !== expectedType && data.type != null) {
      throw new Error(
        `Expected type ${expectedType} in ${sourcePath}, got ${type}`,
      );
    }
    items.push({ id, type: expectedType ?? type, data, body, sourcePath });
  }
  return items;
}

function mergeById<T extends { id: string }>(
  fromJson: T[],
  fromMd: MarkdownKnowledgeItem[],
  mapMd: (item: MarkdownKnowledgeItem) => T,
): T[] {
  const map = new Map<string, T>();
  for (const item of fromJson) map.set(item.id, item);
  for (const md of fromMd) {
    const mapped = mapMd(md);
    const prev = map.get(mapped.id);
    map.set(mapped.id, prev ? { ...prev, ...mapped } : mapped);
  }
  return [...map.values()];
}

export type KnowledgeLibrary = {
  concepts: Concept[];
  guides: Guide[];
  scenarios: Scenario[];
  decisions: Decision[];
  glossary: GlossaryTerm[];
  visuals: Visual[];
  diagrams: Diagram[];
  plantuml: PlantUmlDiagram[];
  relationships: RelationshipsFile["relationships"];
  uiClients: UiClientsFile["clients"];
  apis: ApisFile["apis"];
  examples: Example[];
  sampleData: SampleDataset[];
  tutorials: Tutorial[];
  snippets: SnippetsFile["snippets"];
  /** Markdown bodies keyed by `${type}:${id}` when authored as MD. */
  markdownBodies: Record<string, string>;
};

/** Extract PlantUML source from MD body (fenced plantuml or raw @startuml). */
export function extractPlantUmlCode(body: string): string {
  const fenced = body.match(/```(?:plantuml)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const start = body.indexOf("@startuml");
  if (start >= 0) {
    const end = body.indexOf("@enduml", start);
    if (end >= 0) return body.slice(start, end + "@enduml".length).trim();
    return body.slice(start).trim();
  }
  return body.trim();
}

/** Load diagrams/*.plantuml.md files. */
export function loadPlantUmlMarkdownDir(dir: string): PlantUmlDiagram[] {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const out: PlantUmlDiagram[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".plantuml.md")) continue;
    const sourcePath = join(dir, name);
    const raw = readFileSync(sourcePath, "utf8");
    const { data, body } = splitFrontMatter(raw);
    const id = String(
      data.id ?? name.replace(/\.plantuml\.md$/, ""),
    );
    const code =
      typeof data.code === "string" && data.code.trim()
        ? String(data.code)
        : extractPlantUmlCode(body);
    out.push(
      PlantUmlSchema.parse({
        type: "plantuml",
        id,
        title: String(data.title ?? id),
        summary: String(data.summary ?? ""),
        textAlternative: String(data.textAlternative ?? ""),
        howToRead: String(data.howToRead ?? ""),
        code,
        why: data.why != null ? String(data.why) : undefined,
        audiences: Array.isArray(data.audiences) ? data.audiences : [],
        related: Array.isArray(data.related) ? data.related : [],
        tags: Array.isArray(data.tags) ? data.tags : [],
      }),
    );
  }
  return out;
}

/**
 * Load optional knowledge content from a docs library root.
 * Reads data/*.json and optional concepts|guides|scenarios|decisions Markdown dirs.
 */
export function loadKnowledgeLibrary(contentRoot: string): KnowledgeLibrary {
  const data = join(contentRoot, "data");
  const markdownBodies: Record<string, string> = {};

  const conceptsJson = loadConcepts(join(data, "concepts.json"));
  const conceptMd = loadMarkdownKnowledgeDir(
    join(contentRoot, "concepts"),
    "concept",
  );
  for (const m of conceptMd) markdownBodies[`concept:${m.id}`] = m.body;

  const guidesJson = loadGuides(join(data, "guides.json"));
  const guideMd = loadMarkdownKnowledgeDir(join(contentRoot, "guides"), "guide");
  for (const m of guideMd) markdownBodies[`guide:${m.id}`] = m.body;

  const scenariosJson = loadScenarios(join(data, "scenarios.json"));
  const scenarioMd = loadMarkdownKnowledgeDir(
    join(contentRoot, "scenarios"),
    "scenario",
  );
  for (const m of scenarioMd) markdownBodies[`scenario:${m.id}`] = m.body;

  const decisionsJson = loadDecisions(join(data, "decisions.json"));
  const decisionMd = loadMarkdownKnowledgeDir(
    join(contentRoot, "decisions"),
    "decision",
  );
  for (const m of decisionMd) markdownBodies[`decision:${m.id}`] = m.body;

  const mapUnderstanding = (item: MarkdownKnowledgeItem) => {
    const fm = item.data;
    return {
      id: item.id,
      title: String(fm.title ?? item.id),
      summary: String(fm.summary ?? ""),
      problem: fm.problem != null ? String(fm.problem) : undefined,
      why: fm.why != null ? String(fm.why) : undefined,
      mentalModel: fm.mentalModel != null ? String(fm.mentalModel) : undefined,
      audiences: Array.isArray(fm.audiences) ? (fm.audiences as never[]) : [],
      prerequisites: Array.isArray(fm.prerequisites)
        ? (fm.prerequisites as string[])
        : [],
      related: Array.isArray(fm.related) ? (fm.related as string[]) : [],
      next: Array.isArray(fm.next) ? (fm.next as string[]) : [],
      tags: Array.isArray(fm.tags) ? (fm.tags as string[]) : [],
      invariants: Array.isArray(fm.invariants) ? (fm.invariants as string[]) : [],
      ...fm,
    };
  };

  return {
    concepts: mergeById(conceptsJson.concepts, conceptMd, (m) =>
      ConceptSchema.parse({
        type: "concept",
        ...mapUnderstanding(m),
      }),
    ),
    guides: mergeById(guidesJson.guides, guideMd, (m) =>
      GuideSchema.parse({
        type: "guide",
        steps: [],
        ...mapUnderstanding(m),
      }),
    ),
    scenarios: mergeById(scenariosJson.scenarios, scenarioMd, (m) => {
      const base = mapUnderstanding(m);
      return ScenarioSchema.parse({
        type: "scenario",
        situation: String(m.data.situation ?? base.summary),
        decisionQuestion: String(
          m.data.decisionQuestion ?? "Which path applies?",
        ),
        paths: Array.isArray(m.data.paths) ? m.data.paths : [],
        ...base,
      });
    }),
    decisions: mergeById(decisionsJson.decisions, decisionMd, (m) =>
      DecisionSchema.parse({
        type: "decision",
        options: Array.isArray(m.data.options) ? m.data.options : [],
        ...mapUnderstanding(m),
      }),
    ),
    glossary: loadGlossary(
      existsSync(join(contentRoot, "glossary", "terms.json"))
        ? join(contentRoot, "glossary", "terms.json")
        : join(data, "glossary.json"),
    ).terms,
    visuals: loadVisuals(
      existsSync(join(contentRoot, "visuals", "visuals.json"))
        ? join(contentRoot, "visuals", "visuals.json")
        : join(data, "visuals.json"),
    ).visuals,
    diagrams: loadDiagrams(
      existsSync(join(contentRoot, "diagrams", "diagrams.json"))
        ? join(contentRoot, "diagrams", "diagrams.json")
        : join(data, "diagrams.json"),
    ).diagrams,
    plantuml: loadPlantUmlMarkdownDir(join(contentRoot, "diagrams")),
    relationships: loadRelationships(join(data, "relationships.json"))
      .relationships,
    uiClients: loadUiClients(
      existsSync(join(contentRoot, "ui", "clients.json"))
        ? join(contentRoot, "ui", "clients.json")
        : join(data, "ui-clients.json"),
    ).clients,
    apis: loadApis(join(data, "apis.json")).apis,
    examples: loadExamples(
      existsSync(join(contentRoot, "examples", "examples.json"))
        ? join(contentRoot, "examples", "examples.json")
        : join(data, "examples.json"),
    ).examples,
    sampleData: loadSampleData(
      existsSync(join(contentRoot, "sample-data", "datasets.json"))
        ? join(contentRoot, "sample-data", "datasets.json")
        : join(data, "sample-data.json"),
    ).datasets,
    tutorials: loadTutorials(
      existsSync(join(contentRoot, "tutorials", "tutorials.json"))
        ? join(contentRoot, "tutorials", "tutorials.json")
        : join(data, "tutorials.json"),
    ).tutorials,
    snippets: loadSnippets(join(data, "snippets.json")).snippets,
    markdownBodies,
  };
}

/** Parse optional YAML front matter object without requiring a file. */
export function parseFrontMatterObject(raw: string): Record<string, unknown> {
  const { data } = splitFrontMatter(raw);
  return data;
}

export function parseYamlValue(raw: string): unknown {
  return parseYaml(raw);
}
