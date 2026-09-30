import {
  loadCatalog,
  loadKnowledgeLibrary,
  loadSequences,
  loadSiteConfig,
  loadUseCases,
  validateDocifyLibrary,
  type Catalog,
  type KnowledgeLibrary,
  type SequencesFile,
  type SiteConfig,
  type UseCasesFile,
} from "@x12i/docify-core";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { buildContentBundle, type BuildBundleOptions } from "./build-bundle.js";

export type BuildDocifyLibraryInput = {
  contentRoot: string;
  outDir: string;
  themeBookCss?: string;
  themeSiteCss?: string;
  themeExtrasCss?: string;
  tryPdf?: boolean;
  validate?: boolean;
};

/**
 * High-level library build used by product scripts and the framework CLI.
 */
export async function buildDocifyLibrary(input: BuildDocifyLibraryInput) {
  const contentRoot = input.contentRoot;
  const catalog = loadCatalog(join(contentRoot, "data", "catalog.json"));
  const useCases = loadUseCases(join(contentRoot, "data", "use-cases.json"));
  const site = loadSiteConfig(join(contentRoot, "data", "site.json"));
  const seqPath = join(contentRoot, "data", "sequences.json");
  const sequences = existsSync(seqPath) ? loadSequences(seqPath) : undefined;
  const knowledge = loadKnowledgeLibrary(contentRoot);

  if (input.validate !== false) {
    const vr = validateDocifyLibrary({
      catalog,
      useCases,
      sequences,
      knowledge,
      contentRoot,
      strictUnderstanding: false,
    });
    if (!vr.ok) {
      throw new Error(
        vr.errors.map((e) => `${e.code}: ${e.message}`).join("\n"),
      );
    }
  }

  const opts: BuildBundleOptions = {
    contentRoot,
    outDir: input.outDir,
    catalog,
    useCases,
    site,
    sequences,
    knowledge,
    themeBookCss: input.themeBookCss,
    themeSiteCss: input.themeSiteCss,
    themeExtrasCss: input.themeExtrasCss,
    tryPdf: input.tryPdf,
    validate: false,
  };
  return buildContentBundle(opts);
}

export type {
  Catalog,
  KnowledgeLibrary,
  SequencesFile,
  SiteConfig,
  UseCasesFile,
};
