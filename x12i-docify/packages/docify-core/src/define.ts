import {
  ApisFileSchema,
  ConceptsFileSchema,
  DecisionsFileSchema,
  DiagramsFileSchema,
  DocifyConfigSchema,
  ExamplesFileSchema,
  GlossaryFileSchema,
  GuidesFileSchema,
  PlantUmlFileSchema,
  RelationshipsFileSchema,
  SampleDataFileSchema,
  ScenariosFileSchema,
  SnippetsFileSchema,
  TutorialsFileSchema,
  UiClientsFileSchema,
  VisualsFileSchema,
  type ApisFile,
  type ConceptsFile,
  type DecisionsFile,
  type DiagramsFile,
  type DocifyConfig,
  type ExamplesFile,
  type GlossaryFile,
  type GuidesFile,
  type PlantUmlFile,
  type RelationshipsFile,
  type SampleDataFile,
  type ScenariosFile,
  type SnippetsFile,
  type TutorialsFile,
  type UiClientsFile,
  type VisualsFile,
} from "./knowledge-schema.js";
import {
  ProductSiteConfigSchema,
  ProductSiteModelSchema,
  type ProductSiteConfig,
  type ProductSiteModel,
} from "./product-site-schema.js";
import {
  CatalogSchema,
  SequencesFileSchema,
  SiteConfigSchema,
  UseCasesFileSchema,
  type Catalog,
  type SequencesFile,
  type SiteConfig,
  type UseCasesFile,
} from "./schema.js";

export function defineSite(data: SiteConfig): SiteConfig {
  return SiteConfigSchema.parse(data);
}

export function defineCatalog(data: Catalog): Catalog {
  return CatalogSchema.parse(data);
}

export function defineUseCases(data: UseCasesFile): UseCasesFile {
  return UseCasesFileSchema.parse(data);
}

export function defineSequences(data: SequencesFile): SequencesFile {
  return SequencesFileSchema.parse(data);
}

export function defineConcepts(data: ConceptsFile): ConceptsFile {
  return ConceptsFileSchema.parse(data);
}

export function defineGuides(data: GuidesFile): GuidesFile {
  return GuidesFileSchema.parse(data);
}

export function defineScenarios(data: ScenariosFile): ScenariosFile {
  return ScenariosFileSchema.parse(data);
}

export function defineDecisions(data: DecisionsFile): DecisionsFile {
  return DecisionsFileSchema.parse(data);
}

export function defineGlossary(data: GlossaryFile): GlossaryFile {
  return GlossaryFileSchema.parse(data);
}

export function defineVisuals(data: VisualsFile): VisualsFile {
  return VisualsFileSchema.parse(data);
}

export function defineDiagrams(data: DiagramsFile): DiagramsFile {
  return DiagramsFileSchema.parse(data);
}

export function definePlantUml(data: PlantUmlFile): PlantUmlFile {
  return PlantUmlFileSchema.parse(data);
}

export function definePlantUmlDiagrams(data: PlantUmlFile): PlantUmlFile {
  return definePlantUml(data);
}

export function defineProductSiteConfig(
  data: ProductSiteConfig,
): ProductSiteConfig {
  return ProductSiteConfigSchema.parse(data);
}

export function defineProductSite(data: ProductSiteModel): ProductSiteModel {
  return ProductSiteModelSchema.parse(data);
}

export function defineRelationships(data: RelationshipsFile): RelationshipsFile {
  return RelationshipsFileSchema.parse(data);
}

export function defineUiClients(data: UiClientsFile): UiClientsFile {
  return UiClientsFileSchema.parse(data);
}

export function defineApis(data: ApisFile): ApisFile {
  return ApisFileSchema.parse(data);
}

export function defineExamples(data: ExamplesFile): ExamplesFile {
  return ExamplesFileSchema.parse(data);
}

export function defineSampleData(data: SampleDataFile): SampleDataFile {
  return SampleDataFileSchema.parse(data);
}

export function defineTutorials(data: TutorialsFile): TutorialsFile {
  return TutorialsFileSchema.parse(data);
}

export function defineSnippets(data: SnippetsFile): SnippetsFile {
  return SnippetsFileSchema.parse(data);
}

export function defineDocifyConfig(data: DocifyConfig): DocifyConfig {
  return DocifyConfigSchema.parse(data);
}
