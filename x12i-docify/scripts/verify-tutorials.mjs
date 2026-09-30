#!/usr/bin/env node
/** Validate tutorial definitions (explicit invocation). */
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadKnowledgeLibrary, validateDocifyLibrary, loadCatalog, loadUseCases } from "../packages/docify-core/dist/index.js";
import { existsSync } from "node:fs";
import { loadSequences } from "../packages/docify-core/dist/index.js";

const root = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), ".."));
const knowledge = loadKnowledgeLibrary(root);
const catalog = loadCatalog(join(root, "data", "catalog.json"));
const useCases = loadUseCases(join(root, "data", "use-cases.json"));
const seqPath = join(root, "data", "sequences.json");
const sequences = existsSync(seqPath) ? loadSequences(seqPath) : undefined;

const result = validateDocifyLibrary({
  catalog,
  useCases,
  sequences,
  knowledge,
  contentRoot: root,
  strictUnderstanding: true,
});

let failed = !result.ok;
for (const t of knowledge.tutorials) {
  if (!t.summary) {
    console.error(`ERR tutorial-summary: ${t.id}`);
    failed = true;
  }
  if (t.runnable && !t.verifyCommand && !t.steps.length) {
    console.error(`ERR tutorial-runnable: ${t.id} needs verifyCommand or steps`);
    failed = true;
  }
  if (t.datasetId && !knowledge.sampleData.some((d) => d.id === t.datasetId)) {
    console.warn(`WARN tutorial-dataset: ${t.id} references unknown dataset ${t.datasetId}`);
  }
}
for (const e of result.errors) console.error(`ERR ${e.code}: ${e.message}`);
for (const w of result.warnings) console.warn(`WARN ${w.code}: ${w.message}`);
if (failed) process.exit(1);
console.log(`OK — tutorials validated (${knowledge.tutorials.length}) in ${root}`);
