import { createEbooksSdk, createDocifySdk, type EbooksSdk } from "@x12i/docify-sdk";
import {
  catalog,
  useCases,
  site,
  manifest,
  files,
  knowledge,
  search,
} from "./generated/bundle.js";

/** Pre-wired x12i-docify dogfood knowledge SDK. Prefer `@x12i/docify-docs` going forward. */
export const docify: EbooksSdk = createEbooksSdk({
  catalog: catalog as any,
  useCases: useCases as any,
  site: site as any,
  manifest: manifest as any,
  files,
  knowledge: knowledge as any,
  search: search as any,
});

/** @deprecated Use `docify` or `@x12i/docify-docs` */
export const docifyDocs = docify;

export { catalog, useCases, site, manifest, files, knowledge, search };
export { createDocifySdk, createEbooksSdk };
export default docify;

export {
  defineSite,
  defineCatalog,
  defineUseCases,
  defineSequences,
  defineConcepts,
  defineGuides,
  defineScenarios,
  defineDecisions,
  defineGlossary,
  defineVisuals,
  defineDiagrams,
  defineRelationships,
  defineUiClients,
  defineApis,
  defineExamples,
  defineSampleData,
  defineTutorials,
  defineSnippets,
  defineDocifyConfig,
  validateDocifyLibrary,
  assertValidDocifyLibrary,
  loadKnowledgeLibrary,
  loadDocifyConfig,
} from "@x12i/docify-core";
