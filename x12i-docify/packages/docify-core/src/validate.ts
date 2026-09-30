import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Catalog, SequencesFile, UseCasesFile } from "./schema.js";
import type { KnowledgeLibrary } from "./load-knowledge.js";
import type { Diagram } from "./knowledge-schema.js";
import { checkReadmeShape } from "./readme-template.js";
import { loadSiteConfig } from "./load.js";

export type ValidationIssue = {
  level: "error" | "warning";
  code: string;
  message: string;
  path?: string;
};

export type ValidateLibraryInput = {
  catalog: Catalog;
  useCases: UseCasesFile;
  sequences?: SequencesFile;
  knowledge?: KnowledgeLibrary;
  contentRoot?: string;
  /** When true, missing why/summary on high-value types are errors. */
  strictUnderstanding?: boolean;
  /** When true, incomplete What-is/How-to topic clusters are errors (not warnings). */
  strictTopics?: boolean;
};

export type ValidateLibraryResult = {
  ok: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
};

function err(
  code: string,
  message: string,
  path?: string,
): ValidationIssue {
  return { level: "error", code, message, path };
}

function warn(
  code: string,
  message: string,
  path?: string,
): ValidationIssue {
  return { level: "warning", code, message, path };
}

function uniqueIds(
  items: { id: string }[],
  kind: string,
  issues: ValidationIssue[],
) {
  const seen = new Map<string, number>();
  for (const item of items) {
    const n = (seen.get(item.id) ?? 0) + 1;
    seen.set(item.id, n);
    if (n > 1) {
      issues.push(err("duplicate-id", `Duplicate ${kind} id "${item.id}"`));
    }
  }
}

function validateDiagram(
  diagram: Diagram,
  knownContentIds: Set<string>,
  issues: ValidationIssue[],
) {
  const nodeIds = new Set(diagram.nodes.map((n) => n.id));
  if (!diagram.textAlternative?.trim()) {
    issues.push(
      err(
        "diagram-text-alternative",
        `Diagram "${diagram.id}" requires textAlternative`,
        `diagram:${diagram.id}`,
      ),
    );
  }
  if (!diagram.howToRead?.trim()) {
    issues.push(
      err(
        "diagram-how-to-read",
        `Diagram "${diagram.id}" requires howToRead`,
        `diagram:${diagram.id}`,
      ),
    );
  }
  if (!diagram.summary?.trim()) {
    issues.push(
      err(
        "diagram-summary",
        `Diagram "${diagram.id}" requires summary`,
        `diagram:${diagram.id}`,
      ),
    );
  }
  for (const edge of diagram.edges) {
    if (!nodeIds.has(edge.from)) {
      issues.push(
        err(
          "diagram-edge-from",
          `Diagram "${diagram.id}" edge from unknown node "${edge.from}"`,
          `diagram:${diagram.id}`,
        ),
      );
    }
    if (!nodeIds.has(edge.to)) {
      issues.push(
        err(
          "diagram-edge-to",
          `Diagram "${diagram.id}" edge to unknown node "${edge.to}"`,
          `diagram:${diagram.id}`,
        ),
      );
    }
  }
  for (const node of diagram.nodes) {
    for (const ref of [
      node.conceptId,
      node.guideId,
      node.scenarioId,
      node.decisionId,
      node.useCaseId,
    ]) {
      if (ref && knownContentIds.size && !knownContentIds.has(ref)) {
        issues.push(
          warn(
            "diagram-node-link",
            `Diagram "${diagram.id}" node "${node.id}" links unknown id "${ref}"`,
            `diagram:${diagram.id}`,
          ),
        );
      }
    }
  }
  if (
    diagram.nodes.length === 0 &&
    !diagram.mermaid &&
    !diagram.mermaidPath
  ) {
    issues.push(
      err(
        "diagram-empty",
        `Diagram "${diagram.id}" needs nodes/edges or mermaid source`,
        `diagram:${diagram.id}`,
      ),
    );
  }
}

/**
 * Validate an explicitly authored Docify library.
 * Does not scan product source repositories.
 */
export function validateDocifyLibrary(
  input: ValidateLibraryInput,
): ValidateLibraryResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const issues = { push: (i: ValidationIssue) => {
    if (i.level === "error") errors.push(i);
    else warnings.push(i);
  } };

  const bookIds = new Set(input.catalog.books.map((b) => b.id));
  uniqueIds(input.catalog.books, "book", errors);

  for (const uc of input.useCases.useCases) {
    for (const step of uc.path) {
      if (!bookIds.has(step.bookId)) {
        issues.push(
          err(
            "unknown-book",
            `Use case "${uc.id}" references unknown book "${step.bookId}"`,
            `use-case:${uc.id}`,
          ),
        );
      }
      if (input.contentRoot) {
        const book = input.catalog.books.find((b) => b.id === step.bookId);
        const dir = book?.dir ?? step.bookId;
        const mdPath = `${input.contentRoot.replace(/\/$/, "")}/${dir}/${step.audience}/BOOK.md`;
        if (!existsSync(mdPath)) {
          issues.push(
            err(
              "missing-book-md",
              `Missing BOOK.md for ${step.bookId}/${step.audience}`,
              mdPath,
            ),
          );
        }
      }
    }
    if (input.strictUnderstanding) {
      if (!uc.expectedOutcome && !uc.goal) {
        issues.push(
          err(
            "use-case-outcome",
            `Use case "${uc.id}" needs expectedOutcome or goal`,
            `use-case:${uc.id}`,
          ),
        );
      }
    }
  }
  uniqueIds(input.useCases.useCases, "use-case", errors);

  if (input.sequences) {
    for (const seq of input.sequences.sequences) {
      for (const step of seq.steps) {
        for (const link of step.links) {
          if (!bookIds.has(link.bookId)) {
            issues.push(
              err(
                "unknown-book",
                `Sequence "${seq.id}" step "${step.id}" unknown book "${link.bookId}"`,
                `sequence:${seq.id}`,
              ),
            );
          }
        }
      }
    }
  }

  const k = input.knowledge;
  const knownIds = new Set<string>([
    ...bookIds,
    ...input.useCases.useCases.map((u) => u.id),
  ]);

  if (k) {
    for (const c of k.concepts) knownIds.add(c.id);
    for (const g of k.guides) knownIds.add(g.id);
    for (const s of k.scenarios) knownIds.add(s.id);
    for (const d of k.decisions) knownIds.add(d.id);
    for (const t of k.tutorials) knownIds.add(t.id);
    for (const d of k.diagrams) knownIds.add(d.id);
    for (const p of k.plantuml || []) knownIds.add(p.id);

    uniqueIds(k.concepts, "concept", errors);
    uniqueIds(k.guides, "guide", errors);
    uniqueIds(k.scenarios, "scenario", errors);
    uniqueIds(k.decisions, "decision", errors);
    uniqueIds(k.diagrams, "diagram", errors);
    uniqueIds(k.plantuml || [], "plantuml", errors);
    uniqueIds(k.visuals, "visual", errors);
    uniqueIds(k.tutorials, "tutorial", errors);
    uniqueIds(k.examples, "example", errors);

    for (const c of k.concepts) {
      if (!c.summary?.trim()) {
        issues.push(
          err("concept-summary", `Concept "${c.id}" requires summary`, `concept:${c.id}`),
        );
      }
      if (input.strictUnderstanding && !c.why?.trim()) {
        issues.push(
          err("concept-why", `Concept "${c.id}" requires why`, `concept:${c.id}`),
        );
      }
      for (const gid of c.guideIds ?? []) {
        if (!k.guides.some((g) => g.id === gid)) {
          issues.push(
            err(
              "concept-guide",
              `Concept "${c.id}" guideIds references unknown guide "${gid}"`,
              `concept:${c.id}`,
            ),
          );
        }
      }
      for (const eid of c.exampleIds ?? []) {
        if (!k.examples.some((e) => e.id === eid)) {
          issues.push(
            err(
              "concept-example",
              `Concept "${c.id}" exampleIds references unknown example "${eid}"`,
              `concept:${c.id}`,
            ),
          );
        }
      }
      const topicGap = (code: string, message: string) => {
        const issue = input.strictTopics
          ? err(code, message, `concept:${c.id}`)
          : warn(code, message, `concept:${c.id}`);
        issues.push(issue);
      };
      if (!(c.guideIds ?? []).length) {
        topicGap(
          "topic-guide",
          `Concept "${c.id}" (What is) has no guideIds — add a related How-to`,
        );
      }
      if (!(c.exampleIds ?? []).length) {
        topicGap(
          "topic-example",
          `Concept "${c.id}" (What is) has no exampleIds — add evidence for the cluster`,
        );
      }
      if (!c.problem?.trim() || !c.why?.trim()) {
        topicGap(
          "topic-tier-what",
          `Concept "${c.id}" missing tier-1 fields (problem and/or why)`,
        );
      }
      if (!c.mentalModel?.trim()) {
        topicGap(
          "topic-tier-mental",
          `Concept "${c.id}" missing tier-2 mentalModel`,
        );
      }
    }

    for (const g of k.guides) {
      if (!g.summary?.trim()) {
        issues.push(
          err("guide-summary", `Guide "${g.id}" requires summary`, `guide:${g.id}`),
        );
      }
      if (input.strictUnderstanding) {
        if (!g.why?.trim()) {
          issues.push(err("guide-why", `Guide "${g.id}" requires why`, `guide:${g.id}`));
        }
        if (!g.verification?.length) {
          issues.push(
            warn(
              "guide-verification",
              `Guide "${g.id}" should declare verification`,
              `guide:${g.id}`,
            ),
          );
        }
      }
      for (const cid of g.conceptIds ?? []) {
        if (!k.concepts.some((c) => c.id === cid)) {
          issues.push(
            err(
              "guide-concept",
              `Guide "${g.id}" conceptIds references unknown concept "${cid}"`,
              `guide:${g.id}`,
            ),
          );
        }
      }
      for (const eid of g.exampleIds ?? []) {
        if (!k.examples.some((e) => e.id === eid)) {
          issues.push(
            err(
              "guide-example",
              `Guide "${g.id}" exampleIds references unknown example "${eid}"`,
              `guide:${g.id}`,
            ),
          );
        }
      }
      if (!(g.conceptIds ?? []).length) {
        const issue = input.strictTopics
          ? err(
              "topic-concept",
              `Guide "${g.id}" (How to) has no conceptIds — link a What-is concept`,
              `guide:${g.id}`,
            )
          : warn(
              "topic-concept",
              `Guide "${g.id}" (How to) has no conceptIds — link a What-is concept`,
              `guide:${g.id}`,
            );
        issues.push(issue);
      }
    }

    for (const s of k.scenarios) {
      if (!s.situation?.trim() || !s.decisionQuestion?.trim()) {
        issues.push(
          err(
            "scenario-core",
            `Scenario "${s.id}" requires situation and decisionQuestion`,
            `scenario:${s.id}`,
          ),
        );
      }
      if (!s.paths?.length) {
        issues.push(
          err(
            "scenario-paths",
            `Scenario "${s.id}" requires at least one path`,
            `scenario:${s.id}`,
          ),
        );
      }
      for (const p of s.paths ?? []) {
        for (const gid of p.guideIds) {
          if (!knownIds.has(gid) && k.guides.every((g) => g.id !== gid)) {
            issues.push(
              warn(
                "scenario-guide",
                `Scenario "${s.id}" path "${p.id}" links unknown guide "${gid}"`,
                `scenario:${s.id}`,
              ),
            );
          }
        }
      }
    }

    for (const v of k.visuals) {
      if (!v.alt?.trim()) {
        issues.push(err("visual-alt", `Visual "${v.id}" requires alt`, `visual:${v.id}`));
      }
      if (!v.whatToNotice?.length) {
        issues.push(
          err(
            "visual-what-to-notice",
            `Visual "${v.id}" requires whatToNotice`,
            `visual:${v.id}`,
          ),
        );
      }
      if (!v.whyItMatters?.trim()) {
        issues.push(
          err(
            "visual-why",
            `Visual "${v.id}" requires whyItMatters`,
            `visual:${v.id}`,
          ),
        );
      }
    }

    const diagramIssues: ValidationIssue[] = [];
    for (const d of k.diagrams) {
      validateDiagram(d, knownIds, diagramIssues);
    }
    for (const i of diagramIssues) issues.push(i);

    for (const p of k.plantuml || []) {
      if (!p.textAlternative?.trim() || p.textAlternative.trim().length < 10) {
        issues.push(
          err(
            "plantuml-text-alternative",
            `PlantUML "${p.id}" requires textAlternative (≥10 chars)`,
            `plantuml:${p.id}`,
          ),
        );
      }
      if (!p.howToRead?.trim()) {
        issues.push(
          err(
            "plantuml-how-to-read",
            `PlantUML "${p.id}" requires howToRead`,
            `plantuml:${p.id}`,
          ),
        );
      }
      if (!p.code?.trim()) {
        issues.push(
          err(
            "plantuml-code",
            `PlantUML "${p.id}" requires code`,
            `plantuml:${p.id}`,
          ),
        );
      }
      if (!p.summary?.trim()) {
        issues.push(
          err(
            "plantuml-summary",
            `PlantUML "${p.id}" requires summary`,
            `plantuml:${p.id}`,
          ),
        );
      }
    }

    for (const rel of k.relationships) {
      if (!knownIds.has(rel.from)) {
        issues.push(
          warn(
            "rel-from",
            `Relationship "${rel.id}" from unknown id "${rel.from}"`,
            `relationship:${rel.id}`,
          ),
        );
      }
      if (!knownIds.has(rel.to)) {
        issues.push(
          warn(
            "rel-to",
            `Relationship "${rel.id}" to unknown id "${rel.to}"`,
            `relationship:${rel.id}`,
          ),
        );
      }
    }

    for (const t of k.tutorials) {
      if (t.runnable && !t.verifyCommand && !t.steps.length) {
        issues.push(
          warn(
            "tutorial-runnable",
            `Runnable tutorial "${t.id}" should declare verifyCommand or steps`,
            `tutorial:${t.id}`,
          ),
        );
      }
    }
  }

  if (input.contentRoot) {
    validateLibraryReadmes(input.contentRoot, issues);
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
  };
}

function validateLibraryReadmes(
  contentRoot: string,
  issues: { push: (i: ValidationIssue) => void },
) {
  const sitePath = join(contentRoot, "data", "site.json");
  let knowledgePackage = "";
  let product = "";
  if (existsSync(sitePath)) {
    try {
      const site = loadSiteConfig(sitePath);
      knowledgePackage = site.knowledgePackage;
      product = site.product;
    } catch {
      /* site validated elsewhere */
    }
  }

  // Platform dogfood may keep a full README about Docify itself.
  if (knowledgePackage === "@x12i/docify" || product === "docify") {
    return;
  }

  const rootReadme = join(contentRoot, "README.md");
  if (!existsSync(rootReadme)) {
    issues.push(
      warn(
        "readme-missing",
        "Library root README.md missing — use libraryRootReadme() / docify init template (two lines only)",
        rootReadme,
      ),
    );
  } else {
    const shape = checkReadmeShape(
      readFileSync(rootReadme, "utf8"),
      "library-root",
    );
    for (const s of shape) {
      issues.push(warn(s.code, s.message, rootReadme));
    }
  }

  if (!knowledgePackage) return;

  const packagesDir = join(contentRoot, "packages");
  if (!existsSync(packagesDir)) return;
  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const pkgPath = join(packagesDir, entry.name, "package.json");
    if (!existsSync(pkgPath)) continue;
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as { name?: string };
      if (pkg.name !== knowledgePackage) continue;
    } catch {
      continue;
    }
    const pkgReadme = join(packagesDir, entry.name, "README.md");
    if (!existsSync(pkgReadme)) {
      issues.push(
        warn(
          "readme-missing",
          `Knowledge package README.md missing for ${knowledgePackage} — use knowledgePackageReadme() (two lines only)`,
          pkgReadme,
        ),
      );
      continue;
    }
    const shape = checkReadmeShape(
      readFileSync(pkgReadme, "utf8"),
      "knowledge-package",
    );
    for (const s of shape) {
      issues.push(warn(s.code, s.message, pkgReadme));
    }
  }
}

/** Convenience: throw if validation has errors. */
export function assertValidDocifyLibrary(input: ValidateLibraryInput): void {
  const result = validateDocifyLibrary(input);
  if (!result.ok) {
    const msg = result.errors.map((e) => `${e.code}: ${e.message}`).join("\n");
    throw new Error(`Docify validation failed:\n${msg}`);
  }
}

export type TopicClusterRow = {
  conceptId: string;
  title: string;
  guideIds: string[];
  exampleIds: string[];
  hasProblem: boolean;
  hasWhy: boolean;
  hasMentalModel: boolean;
  hasHowItWorks: boolean;
  complete: boolean;
};

/** Matrix of Concept (What is) hubs → How-to guides → examples → tier fields. */
export function topicClusterGaps(knowledge: KnowledgeLibrary): TopicClusterRow[] {
  return knowledge.concepts.map((c) => {
    const guideIds = c.guideIds ?? [];
    const exampleIds = c.exampleIds ?? [];
    const hasProblem = Boolean(c.problem?.trim());
    const hasWhy = Boolean(c.why?.trim());
    const hasMentalModel = Boolean(c.mentalModel?.trim());
    const hasHowItWorks = Boolean(c.howItWorks?.trim());
    const complete =
      guideIds.length > 0 &&
      exampleIds.length > 0 &&
      hasProblem &&
      hasWhy &&
      hasMentalModel;
    return {
      conceptId: c.id,
      title: c.title,
      guideIds,
      exampleIds,
      hasProblem,
      hasWhy,
      hasMentalModel,
      hasHowItWorks,
      complete,
    };
  });
}
