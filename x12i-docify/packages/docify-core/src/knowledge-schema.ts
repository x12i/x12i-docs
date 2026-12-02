import { z } from "zod";
import { AudienceSchema } from "./schema.js";

/** Shared human-understanding / agent-rationale fields.
 * Explanation tiers (Concept = What is…; Guide = How to…):
 * 0 glance = title+summary; 1 what/why = problem+why; 2 mental model;
 * 3 mechanism/procedure = howItWorks / steps; 4 evidence = exampleIds;
 * 5 boundaries = invariants / whenNotToUse / recovery.
 */
export const UnderstandingFieldsSchema = z.object({
  summary: z.string().min(1),
  problem: z.string().optional(),
  why: z.string().optional(),
  mentalModel: z.string().optional(),
  outcome: z.string().optional(),
  audiences: z.array(AudienceSchema).default([]),
  whenItMatters: z.array(z.string().min(1)).default([]),
  whenNotToUse: z.array(z.string().min(1)).default([]),
  prerequisites: z.array(z.string().min(1)).default([]),
  related: z.array(z.string().min(1)).default([]),
  next: z.array(z.string().min(1)).default([]),
  exampleIds: z.array(z.string().min(1)).default([]),
  commonMistakes: z.array(z.string().min(1)).default([]),
  successCriteria: z.array(z.string().min(1)).default([]),
  invariants: z.array(z.string().min(1)).default([]),
  alternatives: z.array(z.string().min(1)).default([]),
  confirmationRequired: z.boolean().optional(),
  tags: z.array(z.string().min(1)).default([]),
  version: z.string().optional(),
});

/** Concept = “What is…” — topic hub for a documented thing. */
export const ConceptSchema = UnderstandingFieldsSchema.extend({
  id: z.string().min(1),
  type: z.literal("concept").default("concept"),
  title: z.string().min(1),
  technicalName: z.string().optional(),
  howItWorks: z.string().optional(),
  /** Related How-to guides for this topic cluster. */
  guideIds: z.array(z.string().min(1)).default([]),
  visualIds: z.array(z.string().min(1)).default([]),
  diagramIds: z.array(z.string().min(1)).default([]),
  referenceIds: z.array(z.string().min(1)).default([]),
});
export type Concept = z.infer<typeof ConceptSchema>;

export const ConceptsFileSchema = z.object({
  concepts: z.array(ConceptSchema).default([]),
});
export type ConceptsFile = z.infer<typeof ConceptsFileSchema>;

export const GuideStepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  body: z.string().optional(),
  expectedResult: z.string().optional(),
  why: z.string().optional(),
  optional: z.boolean().default(false),
  confirmationRequired: z.boolean().optional(),
});

/** Guide = “How to…” — bounded production procedure. */
export const GuideSchema = UnderstandingFieldsSchema.extend({
  id: z.string().min(1),
  type: z.literal("guide").default("guide"),
  title: z.string().min(1),
  useWhen: z.array(z.string().min(1)).default([]),
  doNotUseWhen: z.array(z.string().min(1)).default([]),
  startingState: z.string().optional(),
  inputs: z.array(z.string().min(1)).default([]),
  permissions: z.array(z.string().min(1)).default([]),
  steps: z.array(GuideStepSchema).default([]),
  verification: z.array(z.string().min(1)).default([]),
  recovery: z.array(z.string().min(1)).default([]),
  /** Related What-is concepts this how-to belongs to. */
  conceptIds: z.array(z.string().min(1)).default([]),
  tutorialIds: z.array(z.string().min(1)).default([]),
  referenceIds: z.array(z.string().min(1)).default([]),
  scenarioIds: z.array(z.string().min(1)).default([]),
});
export type Guide = z.infer<typeof GuideSchema>;

export const GuidesFileSchema = z.object({
  guides: z.array(GuideSchema).default([]),
});
export type GuidesFile = z.infer<typeof GuidesFileSchema>;

export const ScenarioPathSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  when: z.string().min(1),
  rationale: z.string().optional(),
  guideIds: z.array(z.string().min(1)).default([]),
  expectedOutcome: z.string().optional(),
  confirmationRequired: z.boolean().optional(),
});

export const ScenarioSchema = UnderstandingFieldsSchema.extend({
  id: z.string().min(1),
  type: z.literal("scenario").default("scenario"),
  title: z.string().min(1),
  situation: z.string().min(1),
  preconditions: z.array(z.string().min(1)).default([]),
  signals: z.array(z.string().min(1)).default([]),
  decisionQuestion: z.string().min(1),
  paths: z.array(ScenarioPathSchema).min(1),
  verification: z.array(z.string().min(1)).default([]),
  recovery: z.array(z.string().min(1)).default([]),
  escalation: z.string().optional(),
});
export type Scenario = z.infer<typeof ScenarioSchema>;

export const ScenariosFileSchema = z.object({
  scenarios: z.array(ScenarioSchema).default([]),
});
export type ScenariosFile = z.infer<typeof ScenariosFileSchema>;

export const DecisionOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  summary: z.string().min(1),
  tradeoffs: z.array(z.string().min(1)).default([]),
  recommended: z.boolean().default(false),
});

export const DecisionSchema = UnderstandingFieldsSchema.extend({
  id: z.string().min(1),
  type: z.literal("decision").default("decision"),
  title: z.string().min(1),
  recommendedDefault: z.string().optional(),
  options: z.array(DecisionOptionSchema).min(1),
  exceptions: z.array(z.string().min(1)).default([]),
  consequences: z.array(z.string().min(1)).default([]),
});
export type Decision = z.infer<typeof DecisionSchema>;

export const DecisionsFileSchema = z.object({
  decisions: z.array(DecisionSchema).default([]),
});
export type DecisionsFile = z.infer<typeof DecisionsFileSchema>;

export const GlossaryTermSchema = z.object({
  id: z.string().min(1),
  term: z.string().min(1),
  meaning: z.string().min(1),
  technicalName: z.string().optional(),
  aliases: z.array(z.string().min(1)).default([]),
  relatedConceptIds: z.array(z.string().min(1)).default([]),
  firstPageId: z.string().optional(),
  example: z.string().optional(),
});
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;

export const GlossaryFileSchema = z.object({
  terms: z.array(GlossaryTermSchema).default([]),
});
export type GlossaryFile = z.infer<typeof GlossaryFileSchema>;

export const VisualSchema = z.object({
  id: z.string().min(1),
  src: z.string().min(1),
  alt: z.string().min(1),
  caption: z.string().min(1),
  conceptIds: z.array(z.string().min(1)).default([]),
  guideIds: z.array(z.string().min(1)).default([]),
  whatToNotice: z.array(z.string().min(1)).min(1),
  whyItMatters: z.string().min(1),
  textEquivalent: z.string().optional(),
  sourceVersion: z.string().optional(),
  clientId: z.string().optional(),
  screenId: z.string().optional(),
  flowId: z.string().optional(),
});
export type Visual = z.infer<typeof VisualSchema>;

export const VisualsFileSchema = z.object({
  visuals: z.array(VisualSchema).default([]),
});
export type VisualsFile = z.infer<typeof VisualsFileSchema>;

export const DiagramNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string().optional(),
  conceptId: z.string().optional(),
  guideId: z.string().optional(),
  scenarioId: z.string().optional(),
  decisionId: z.string().optional(),
  useCaseId: z.string().optional(),
});

export const DiagramEdgeSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  label: z.string().optional(),
  description: z.string().optional(),
});

export const DiagramTypeSchema = z.enum([
  "flow",
  "sequence",
  "state",
  "architecture",
  "hierarchy",
  "relationship-map",
  "journey",
  "decision-tree",
  "entity-relationship",
]);

export const DiagramSchema = z.object({
  id: z.string().min(1),
  type: DiagramTypeSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  why: z.string().min(1),
  direction: z
    .enum(["left-to-right", "top-to-bottom", "right-to-left", "bottom-to-top"])
    .optional(),
  nodes: z.array(DiagramNodeSchema).default([]),
  edges: z.array(DiagramEdgeSchema).default([]),
  howToRead: z.string().min(1),
  keyTakeaways: z.array(z.string().min(1)).default([]),
  textAlternative: z.string().min(1),
  mermaid: z.string().optional(),
  mermaidPath: z.string().optional(),
  audiences: z.array(AudienceSchema).default([]),
  related: z.array(z.string().min(1)).default([]),
  tags: z.array(z.string().min(1)).default([]),
});
export type Diagram = z.infer<typeof DiagramSchema>;

export const DiagramsFileSchema = z.object({
  diagrams: z.array(DiagramSchema).default([]),
});
export type DiagramsFile = z.infer<typeof DiagramsFileSchema>;

/** PlantUML diagram authored as diagrams/*.plantuml.md */
export const PlantUmlSchema = z.object({
  id: z.string().min(1),
  type: z.literal("plantuml").default("plantuml"),
  title: z.string().min(1),
  summary: z.string().min(1),
  textAlternative: z
    .string()
    .min(10, "Must provide a meaningful alternative for agents/a11y"),
  howToRead: z.string().min(1),
  code: z.string().min(1),
  why: z.string().optional(),
  audiences: z.array(AudienceSchema).default([]),
  related: z.array(z.string().min(1)).default([]),
  tags: z.array(z.string().min(1)).default([]),
});
export type PlantUmlDiagram = z.infer<typeof PlantUmlSchema>;

export const PlantUmlFileSchema = z.object({
  plantuml: z.array(PlantUmlSchema).default([]),
});
export type PlantUmlFile = z.infer<typeof PlantUmlFileSchema>;

export const RelationshipTypeSchema = z.enum([
  "prerequisiteOf",
  "relatedTo",
  "partOf",
  "explains",
  "demonstratedBy",
  "usedBy",
  "followedBy",
  "alternativeTo",
  "contrastsWith",
]);

export const KnowledgeRelationshipSchema = z.object({
  id: z.string().min(1),
  type: z.union([RelationshipTypeSchema, z.string().regex(/^[a-z0-9]+:.+/i)]),
  from: z.string().min(1),
  to: z.string().min(1),
  label: z.string().optional(),
  description: z.string().optional(),
});
export type KnowledgeRelationship = z.infer<typeof KnowledgeRelationshipSchema>;

export const RelationshipsFileSchema = z.object({
  relationships: z.array(KnowledgeRelationshipSchema).default([]),
});
export type RelationshipsFile = z.infer<typeof RelationshipsFileSchema>;

export const UiScreenSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  route: z.string().min(1),
  purpose: z.string().min(1),
  audiences: z.array(AudienceSchema).default([]),
  prerequisites: z.array(z.string().min(1)).default([]),
  controls: z.array(z.string().min(1)).default([]),
  states: z.array(z.string().min(1)).default([]),
  screenshotIds: z.array(z.string().min(1)).default([]),
  fixtureId: z.string().optional(),
  conceptIds: z.array(z.string().min(1)).default([]),
  operationIds: z.array(z.string().min(1)).default([]),
  next: z.array(z.string().min(1)).default([]),
});

export const UiFlowSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  goal: z.string().min(1),
  startingState: z.string().optional(),
  steps: z
    .array(
      z.object({
        id: z.string().min(1),
        action: z.string().min(1),
        expectedState: z.string().optional(),
        screenshotId: z.string().optional(),
      }),
    )
    .default([]),
  sampleDataId: z.string().optional(),
  operationIds: z.array(z.string().min(1)).default([]),
  success: z.string().optional(),
  recovery: z.string().optional(),
});

export const UiClientSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  audiences: z.array(AudienceSchema).default([]),
  baseUrl: z.string().optional(),
  screenIds: z.array(z.string().min(1)).default([]),
  flowIds: z.array(z.string().min(1)).default([]),
  screens: z.array(UiScreenSchema).default([]),
  flows: z.array(UiFlowSchema).default([]),
});
export type UiClient = z.infer<typeof UiClientSchema>;

export const UiClientsFileSchema = z.object({
  clients: z.array(UiClientSchema).default([]),
});
export type UiClientsFile = z.infer<typeof UiClientsFileSchema>;

export const ApiOperationSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  why: z.string().optional(),
  whenToUse: z.string().optional(),
  whenNotToUse: z.string().optional(),
  method: z.string().min(1),
  path: z.string().min(1),
  exampleIds: z.array(z.string().min(1)).default([]),
  conceptIds: z.array(z.string().min(1)).default([]),
  guideIds: z.array(z.string().min(1)).default([]),
});

export const ApiDefinitionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  why: z.string().optional(),
  audiences: z.array(AudienceSchema).default([]),
  openApiPath: z.string().optional(),
  basePaths: z.array(z.string().min(1)).default([]),
  authExplanation: z.string().optional(),
  operations: z.array(ApiOperationSchema).default([]),
  related: z.array(z.string().min(1)).default([]),
});
export type ApiDefinition = z.infer<typeof ApiDefinitionSchema>;

export const ApisFileSchema = z.object({
  apis: z.array(ApiDefinitionSchema).default([]),
});
export type ApisFile = z.infer<typeof ApisFileSchema>;

export const ExampleSchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    "api",
    "sdk",
    "cli",
    "config",
    "record",
    "mapping",
    "error",
    "ui",
    "before-after",
  ]),
  title: z.string().min(1),
  purpose: z.string().min(1),
  input: z.string().optional(),
  expectedOutput: z.string().optional(),
  expectedError: z.string().optional(),
  explanation: z.string().optional(),
  audiences: z.array(AudienceSchema).default([]),
  language: z.string().optional(),
  schemaId: z.string().optional(),
  datasetId: z.string().optional(),
  conceptIds: z.array(z.string().min(1)).default([]),
  operationIds: z.array(z.string().min(1)).default([]),
  lastVerified: z.string().optional(),
});
export type Example = z.infer<typeof ExampleSchema>;

export const ExamplesFileSchema = z.object({
  examples: z.array(ExampleSchema).default([]),
});
export type ExamplesFile = z.infer<typeof ExamplesFileSchema>;

export const SampleDatasetSchema = z.object({
  id: z.string().min(1),
  version: z.string().min(1),
  purpose: z.string().min(1),
  files: z.array(z.string().min(1)).default([]),
  schemas: z.array(z.string().min(1)).default([]),
  seedInstructions: z.string().optional(),
  resetInstructions: z.string().optional(),
  entities: z.array(z.string().min(1)).default([]),
  expectedRelationships: z.array(z.string().min(1)).default([]),
  sensitivity: z.enum(["public", "internal", "restricted"]).default("public"),
  origin: z.enum(["fictional", "anonymized", "synthetic"]).default("synthetic"),
});
export type SampleDataset = z.infer<typeof SampleDatasetSchema>;

export const SampleDataFileSchema = z.object({
  datasets: z.array(SampleDatasetSchema).default([]),
});
export type SampleDataFile = z.infer<typeof SampleDataFileSchema>;

export const TutorialStepSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["explanation", "command", "api", "sdk", "ui", "verification"]),
  title: z.string().min(1),
  body: z.string().optional(),
  command: z.string().optional(),
  expected: z.string().optional(),
  screenshotId: z.string().optional(),
});

export const TutorialSchema = UnderstandingFieldsSchema.extend({
  id: z.string().min(1),
  type: z.literal("tutorial").default("tutorial"),
  title: z.string().min(1),
  requiredServices: z.array(z.string().min(1)).default([]),
  datasetId: z.string().optional(),
  setup: z.array(z.string().min(1)).default([]),
  steps: z.array(TutorialStepSchema).default([]),
  verification: z.array(z.string().min(1)).default([]),
  reset: z.array(z.string().min(1)).default([]),
  troubleshooting: z.array(z.string().min(1)).default([]),
  runnable: z.boolean().default(false),
  verifyCommand: z.string().optional(),
  lastVerified: z.string().optional(),
});
export type Tutorial = z.infer<typeof TutorialSchema>;

export const TutorialsFileSchema = z.object({
  tutorials: z.array(TutorialSchema).default([]),
});
export type TutorialsFile = z.infer<typeof TutorialsFileSchema>;

export const SourceSnippetSchema = z.object({
  id: z.string().min(1),
  path: z.string().min(1),
  startMarker: z.string().optional(),
  endMarker: z.string().optional(),
  language: z.string().optional(),
  purpose: z.string().min(1),
  expectedSymbol: z.string().optional(),
  version: z.string().optional(),
});
export type SourceSnippet = z.infer<typeof SourceSnippetSchema>;

export const SnippetsFileSchema = z.object({
  snippets: z.array(SourceSnippetSchema).default([]),
});
export type SnippetsFile = z.infer<typeof SnippetsFileSchema>;

export const SearchRecordSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  aliases: z.array(z.string()).default([]),
  audiences: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  goals: z.array(z.string()).default([]),
  path: z.string().min(1),
  webPath: z.string().optional(),
  prerequisites: z.array(z.string()).default([]),
  related: z.array(z.string()).default([]),
  packIds: z.array(z.string()).default([]),
});
export type SearchRecord = z.infer<typeof SearchRecordSchema>;

export const SearchIndexSchema = z.object({
  version: z.literal(1),
  product: z.string().min(1),
  generatedAt: z.string().optional(),
  records: z.array(SearchRecordSchema),
});
export type SearchIndex = z.infer<typeof SearchIndexSchema>;

export const PackMetaSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  markdownPath: z.string().min(1),
  files: z.array(z.string()).default([]),
  related: z.array(z.string()).default([]),
});
export type PackMeta = z.infer<typeof PackMetaSchema>;

/** Root monorepo publishing/build configuration. */
export const DocifyConfigSchema = z.object({
  $schema: z.string().optional(),
  product: z.object({
    name: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
  }),
  content: z.object({
    root: z.string().min(1),
  }),
  build: z.object({
    outputDir: z.string().min(1),
  }),
  serve: z
    .object({
      port: z.number().int().positive().default(4173),
      host: z.string().default("127.0.0.1"),
    })
    .optional(),
  publish: z
    .object({
      provider: z.literal("cloudflare-pages"),
      projectName: z.string().min(1),
      productionBranch: z.string().default("main"),
      /** Cloudflare account ID (also accepted via CLOUDFLARE_ACCOUNT_ID). */
      accountId: z.string().min(1).optional(),
      hostname: z
        .object({
          prefix: z.string().min(1),
          name: z.string().min(1),
          domain: z.string().min(1),
        })
        .optional(),
      hostnameOverride: z.string().optional(),
      /**
       * When hostname is already on another Pages project, adopt that project
       * instead of failing (CLI: `--adopt`).
       */
      adoptExistingProject: z.boolean().optional(),
      smokePaths: z.array(z.string().min(1)).default(["/", "/agent-manifest.json"]),
    })
    .optional(),
  /**
   * Optional Graphify (graphifyy) authoring sidecar — never product publish truth.
   * Absence is fine; docify build never requires Graphify.
   */
  graphify: z
    .object({
      enabled: z.boolean().default(false),
      /** Paths (relative to content root or absolute) for code extract. */
      roots: z.array(z.string().min(1)).default(["."]),
      outDir: z.string().min(1).default("graphify-out"),
      /** Whether authors opt to commit graphify-out (default no). */
      commitArtifact: z.boolean().default(false),
    })
    .optional(),
  /**
   * Optional hybrid-db center. Absence keeps the embedded SDK and Pages publish.
   * Connection secrets stay in the environment, never in this file.
   */
  center: z
    .object({
      /** npm knowledge package name, for example `@x12i/memorix-docs`. */
      package: z.string().min(1),
      /** Stable catalog slug. Matches `product.slug` for libraries in this repo. */
      slug: z.string().regex(/^[a-z0-9-]+$/),
    })
    .optional(),
});
export type DocifyConfig = z.infer<typeof DocifyConfigSchema>;

export function resolvePublishHostname(
  publish: NonNullable<DocifyConfig["publish"]>,
): string {
  if (publish.hostnameOverride) return publish.hostnameOverride;
  if (!publish.hostname) {
    throw new Error("publish.hostname or publish.hostnameOverride is required");
  }
  const { prefix, name, domain } = publish.hostname;
  return `${prefix}.${name}.${domain}`;
}
