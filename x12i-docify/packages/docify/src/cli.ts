#!/usr/bin/env node
/**
 * Docify framework CLI — authoring, validation, build helpers, and publish.
 * Knowledge-package shortcuts remain available when a dogfood/product SDK is linked.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadCatalog,
  loadDocifyConfig,
  loadKnowledgeLibrary,
  loadSequences,
  loadSiteConfig,
  loadUseCases,
  topicClusterGaps,
  validateDocifyLibrary,
  buildAuthoredKnowledgeGraph,
  formatKnowledgeGraphReport,
  queryKnowledgeGraph,
  pathInKnowledgeGraph,
} from "@x12i/docify-core";

const args = process.argv.slice(2);
const cmd = args[0];

function usage() {
  console.error(`Usage:
  docify init [dir]                 Scaffold a product docs library (+ docify.config.json)
  docify scaffold <type> [id]       concept|guide|scenario|decision|diagram|plantuml|flow|visual|tutorial|product-site
  docify validate [contentRoot]     Validate schemas, links, diagrams, understanding fields
       --strict-topics              Fail when What-is/How-to topic clusters are incomplete
  docify validate tutorials [root]  Validate tutorial definitions
  docify validate product-site [dir] Validate product mini-site (+ copy lint)
  docify gaps [contentRoot]         Print Concept → Guide → Example cluster matrix
  docify graph emit [contentRoot]   Write authored GRAPH.json + GRAPH_REPORT.md under dist/bundle (or --out)
  docify graph report [contentRoot] Print GRAPH_REPORT.md for authored knowledge
  docify graph query <q> [root]     Search authored graph nodes
  docify graph path <from> <to> [root]  BFS path on authored graph
  docify graphify check             Detect external graphify CLI (optional; not a dependency)
  docify graphify extract [path…]   Shell out to graphify extract on configured/code roots
  docify graphify suggest [root]    Diff Graphify map vs authored concepts (drafts with --write)
  docify graphify install-skill     Print project skill install commands (Cursor / agents)
  docify build [contentRoot]        Build content bundle into <root>/dist/bundle
  docify build product-site [dir]   Build product mini-site into dist/product-site
  docify serve [webDir]             Serve web tree, smoke CSS/JS, open browser
       --port N  --no-open  --no-smoke  --rebuild
  docify serve product-site [dir]   Serve product mini-site (default port 4175)
  docify verify assets [webDir]     Fail when CSS/JS refs are missing (optional --serve URL)
  docify verify package [bundleDir] Fail when open-Markdown contract artifacts are missing
  docify verify product-site [dist] Fail when product-site required assets are missing
  docify product-site derive [dir]  Draft marketing copy from knowledge/books/README/CLI
  docify product-site review [dir]  List records needing owner attention
  docify product-site approve [dir] Sign-off copy (audited in front matter)
  docify product-site drift [dir]   Report stale copy after docs change
  docify publish connect|setup|whoami|preflight|status|deployments
  docify publish [--preview] [--branch name] [--config path] [--adopt]
  docify publish rollback <id>
  docify publish product-site connect|setup|whoami|preflight|deploy|status|deployments|rollback [dir]
       [--preview] [--branch name] [--adopt]

Publish tips (agents):
  - Set publish.accountId when \`wrangler whoami\` lists multiple accounts.
  - Prefer the existing Pages project that already serves the hostname (or --adopt).
  docify release plan [--root repo] List package versions and what would publish
  docify release bump [patch|minor|major] [--filter name] [--root repo]
  docify release publish [--dry-run] [--root repo]

Knowledge SDK (when installed as product docs package):
  docify use-case <id>
  docify book <id> <audience>
  docify list-use-cases | list-books
`);
}

function findConfig(start = process.cwd()): string | null {
  let dir = start;
  for (;;) {
    const p = join(dir, "docify.config.json");
    if (existsSync(p)) return p;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function contentRootFromArgs(fallback = process.cwd()): string {
  const i = args.findIndex((a) => a === "--root" || a === "--content");
  if (i >= 0 && args[i + 1]) return resolve(args[i + 1]);
  // Subcommand CLIs: docify graph emit [root], graphify suggest [root], scaffold <type>
  const skipPositionalRoot =
    cmd === "scaffold" ||
    cmd === "publish" ||
    cmd === "graph" ||
    cmd === "graphify" ||
    cmd === "product-site" ||
    cmd === "verify" ||
    cmd === "release";
  if (cmd === "graph") {
    // graph emit|report [root]; graph query q [root]; graph path a b [root]
    const sub = args[1];
    let pos: string | null = null;
    if (sub === "query") pos = args[3] && !args[3].startsWith("-") ? args[3] : null;
    else if (sub === "path") pos = args[4] && !args[4].startsWith("-") ? args[4] : null;
    else if (sub === "emit" || sub === "report")
      pos = args[2] && !args[2].startsWith("-") ? args[2] : null;
    if (pos) return resolve(pos);
  } else if (cmd === "graphify") {
    const sub = args[1];
    if (sub === "suggest") {
      const pos = args[2] && !args[2].startsWith("-") ? args[2] : null;
      if (pos) return resolve(pos);
    }
  } else {
    const positional = args[1] && !args[1].startsWith("-") ? args[1] : null;
    if (positional && !skipPositionalRoot) return resolve(positional);
  }
  const cfgPath = findConfig();
  if (cfgPath) {
    const cfg = loadDocifyConfig(cfgPath);
    return resolve(dirname(cfgPath), cfg.content.root);
  }
  return resolve(fallback);
}

const TEMPLATES: Record<string, (id: string) => string> = {
  concept: (id) => `---
id: ${id}
type: concept
title: ${id.replace(/-/g, " ")}
summary: One-sentence direct answer (What is…).
problem: What goes wrong without this concept.
why: Why the product uses this design.
mentalModel: Smallest correct mental model.
audiences: [developers, builders]
prerequisites: []
related: []
next: []
guideIds: []
exampleIds: []
diagramIds: []
---

# ${id.replace(/-/g, " ")}

## What is

Direct definition.

## Problem

## Why

## Mental model

## How it works

## How to

Link guideIds above (How-to procedures for this topic).

## Examples

Link exampleIds above.

## Related
`,
  guide: (id) => `---
id: ${id}
type: guide
title: ${id.replace(/-/g, " ")}
summary: Bounded outcome this guide achieves (How to…).
why: Why this is the supported procedure.
audiences: [developers]
confirmationRequired: false
invariants: []
prerequisites: []
related: []
conceptIds: []
exampleIds: []
---

# ${id.replace(/-/g, " ")}

## How to

## Use this when

## Do not use this when

## Steps

1. …

## Verification

## Recovery

## What is

Link conceptIds above (What-is topic hub).

## Examples
`,
  scenario: (id) => `---
id: ${id}
type: scenario
title: ${id.replace(/-/g, " ")}
summary: Stateful decision path.
situation: Observable current state.
decisionQuestion: Which path applies?
audiences: [operators]
invariants: []
paths:
  - id: path-a
    label: Path A
    when: Condition A
    guideIds: []
---

# ${id.replace(/-/g, " ")}

## Signals

## Paths

## Escalation
`,
  decision: (id) => `---
id: ${id}
type: decision
title: ${id.replace(/-/g, " ")}
summary: Decision question answered here.
recommendedDefault: Option A
audiences: [developers]
options:
  - id: a
    label: Option A
    summary: …
    recommended: true
  - id: b
    label: Option B
    summary: …
---

# ${id.replace(/-/g, " ")}
`,
  diagram: (id) =>
    JSON.stringify(
      {
        id,
        type: "flow",
        title: id.replace(/-/g, " "),
        summary: "What this diagram shows.",
        why: "Why this model matters.",
        direction: "left-to-right",
        howToRead: "Follow the arrows from start to end.",
        textAlternative: "Describe the full flow in plain language.",
        keyTakeaways: ["Takeaway one"],
        nodes: [
          { id: "start", label: "Start", description: "Beginning" },
          { id: "end", label: "End", description: "Outcome" },
        ],
        edges: [
          {
            from: "start",
            to: "end",
            label: "next",
            description: "Progresses to outcome",
          },
        ],
      },
      null,
      2,
    ) + "\n",
  plantuml: (id) => `---
id: ${id}
type: plantuml
title: ${id.replace(/-/g, " ")}
summary: What this PlantUML diagram shows.
textAlternative: Describe the sequence or structure in plain language for agents and screen readers.
howToRead: Read top to bottom. Follow message arrows between lifelines.
tags: []
---

\`\`\`plantuml
@startuml
Alice -> Bob: hello
Bob --> Alice: ack
@enduml
\`\`\`
`,
  flow: (id) => TEMPLATES.diagram!(id),
  visual: (id) =>
    JSON.stringify(
      {
        id,
        src: `images/${id}.png`,
        alt: "Describe the visible UI state",
        caption: "One-line caption",
        whatToNotice: ["Notice A", "Notice B"],
        whyItMatters: "Why this screenshot is evidence in the story",
        conceptIds: [],
      },
      null,
      2,
    ) + "\n",
  tutorial: (id) => `---
id: ${id}
type: tutorial
title: ${id.replace(/-/g, " ")}
summary: What the learner can do afterward.
audiences: [developers]
runnable: false
prerequisites: []
---

# ${id.replace(/-/g, " ")}

## Setup

## Steps

## Verification

## Reset
`,
};

async function runPublish() {
  const sub = args[1];
  const configFlag = args.indexOf("--config");
  const configPath =
    configFlag >= 0 && args[configFlag + 1]
      ? resolve(args[configFlag + 1])
      : findConfig();
  if (!configPath) {
    console.error("No docify.config.json found (use --config path)");
    process.exit(1);
  }
  const configDir = dirname(configPath);
  const raw = JSON.parse(readFileSync(configPath, "utf8"));
  // Resolve build.outputDir relative to the config file so agents can run from anywhere.
  if (raw.build?.outputDir && !raw.build.outputDir.startsWith("/")) {
    raw.build.outputDir = resolve(configDir, raw.build.outputDir);
  }
  const { createDocifyPublisher } = await import("@x12i/docify-export");
  const adopt = args.includes("--adopt");
  const publisher = createDocifyPublisher(raw, {
    adoptExistingProject: adopt || undefined,
  });

  if (sub === "connect") {
    console.log(JSON.stringify(await publisher.connect(), null, 2));
    return;
  }
  if (sub === "setup") {
    console.log(JSON.stringify(await publisher.setup(), null, 2));
    return;
  }
  if (sub === "whoami") {
    console.log(JSON.stringify(await publisher.whoami(), null, 2));
    return;
  }
  if (sub === "preflight") {
    console.log(JSON.stringify(publisher.preflight(), null, 2));
    return;
  }
  if (sub === "status") {
    console.log(JSON.stringify(await publisher.getStatus(), null, 2));
    return;
  }
  if (sub === "deployments") {
    console.log(JSON.stringify(await publisher.listDeployments(), null, 2));
    return;
  }
  if (sub === "rollback") {
    const id = args[2];
    if (!id) {
      console.error("docify publish rollback <deployment-id>");
      process.exit(1);
    }
    console.log(JSON.stringify(await publisher.rollbackDeployment(id), null, 2));
    return;
  }
  const preview = args.includes("--preview");
  const branchIdx = args.indexOf("--branch");
  const branch = branchIdx >= 0 ? args[branchIdx + 1] : undefined;
  const result = await publisher.publish({ preview, branch });
  console.log(JSON.stringify(result, null, 2));
  if (String(result.status).includes("fail")) process.exit(1);
}

async function runServe() {
  const {
    runDocifyDocs,
    verifyWebAssets,
  } = await import("@x12i/docify-export");
  const cfgPath = findConfig();
  let webDir = args[1] && !args[1].startsWith("-") ? resolve(args[1]) : null;
  let port: number | string = process.env.PORT || 4173;
  let label = "Docify docs";

  if (cfgPath) {
    const cfg = loadDocifyConfig(cfgPath);
    const configDir = dirname(cfgPath);
    if (!webDir) webDir = resolve(configDir, cfg.build.outputDir);
    port = cfg.serve?.port ?? port;
    label = `${cfg.product.name} docs`;
  }
  if (!webDir) webDir = resolve(process.cwd(), "dist", "web");

  const portIdx = args.indexOf("--port");
  if (portIdx >= 0 && args[portIdx + 1]) port = args[portIdx + 1];
  const open = !args.includes("--no-open");
  const smoke = !args.includes("--no-smoke");

  if (args.includes("--rebuild") || !existsSync(join(webDir, "index.html"))) {
    console.error(
      "Web tree missing or --rebuild set. Run the product build first (npm run build / npm run build:docs).",
    );
    if (!existsSync(join(webDir, "index.html"))) process.exit(1);
  }

  const assets = verifyWebAssets(webDir);
  if (!assets.ok) {
    console.error("Static asset check failed before serve:");
    for (const i of assets.issues.slice(0, 20)) {
      console.error(`  - ${i.page} → ${i.ref} (${i.reason})`);
    }
    for (const p of assets.unguarded.slice(0, 10)) {
      console.error(`  - unguarded: ${p}`);
    }
    process.exit(1);
  }

  const { handle } = await runDocifyDocs({
    webDir,
    port,
    open,
    smoke,
    label,
  });
  handle.child.on("exit", (code) => process.exit(code ?? 0));
}

async function runVerify() {
  const sub = args[1];
  const {
    verifyWebAssets,
    smokeTestServedSite,
    checkPackageCompleteness,
    REQUIRED_SHELL_ASSETS,
  } = await import("@x12i/docify-export");

  if (sub === "assets") {
    const serveIdx = args.indexOf("--serve");
    const positional = args
      .slice(2)
      .filter((a, i, all) => !a.startsWith("--") && all[i - 1] !== "--serve");
    const cfgPath = findConfig();
    let webDir = positional[0] ? resolve(positional[0]) : null;
    if (!webDir && cfgPath) {
      const cfg = loadDocifyConfig(cfgPath);
      webDir = resolve(dirname(cfgPath), cfg.build.outputDir);
    }
    if (!webDir) webDir = resolve(process.cwd(), "dist", "web");

    if (!existsSync(webDir)) {
      console.error(`No web tree at ${webDir}`);
      process.exit(1);
    }

    const report = verifyWebAssets(webDir);
    const missingRequired = REQUIRED_SHELL_ASSETS.filter(
      (r) => !existsSync(join(webDir!, r)),
    );
    console.log(
      `Web assets: ${report.pages} pages, ${report.checked} local refs checked`,
    );
    if (missingRequired.length) {
      console.error("Missing required shell assets:");
      for (const r of missingRequired) console.error(`  - ${r}`);
    }
    if (report.issues.length) {
      console.error(`Broken asset references (${report.issues.length}):`);
      for (const i of report.issues.slice(0, 40)) {
        console.error(`  - ${i.page} → ${i.ref} (${i.reason})`);
      }
    }
    if (report.unguarded.length) {
      console.error(
        `Pages missing the file:// serve notice (${report.unguarded.length}):`,
      );
      for (const p of report.unguarded.slice(0, 40)) console.error(`  - ${p}`);
    }
    if (report.warnings.length) {
      console.warn(
        `Missing images (${report.warnings.length}) — see screenshots-status.json`,
      );
    }

    let servedOk = true;
    if (serveIdx >= 0 && args[serveIdx + 1]) {
      const smoke = await smokeTestServedSite(args[serveIdx + 1]);
      servedOk = smoke.ok;
      if (!smoke.ok) {
        console.error(`Served smoke test failed against ${args[serveIdx + 1]}:`);
        for (const f of smoke.failures) {
          console.error(`  - ${f.path} → ${f.reason}`);
        }
      }
    }

    if (!report.ok || missingRequired.length || !servedOk) process.exit(1);
    console.log("Web assets OK — stylesheets and scripts all resolve.");
    return;
  }

  if (sub === "package") {
    const positional = args[2] && !args[2].startsWith("-") ? resolve(args[2]) : null;
    const cfgPath = findConfig();
    let bundleDir = positional;
    if (!bundleDir && cfgPath) {
      const cfg = loadDocifyConfig(cfgPath);
      // Prefer sibling dist/bundle next to the web output.
      const web = resolve(dirname(cfgPath), cfg.build.outputDir);
      bundleDir = resolve(dirname(web), "bundle");
      if (!existsSync(bundleDir)) bundleDir = web;
    }
    if (!bundleDir) bundleDir = resolve(process.cwd(), "dist", "bundle");
    const report = checkPackageCompleteness(bundleDir);
    if (!report.ok) {
      console.error(
        "check-package failed:\n" +
          report.missing.map((m) => `  - ${m}`).join("\n"),
      );
      process.exit(1);
    }
    console.log("check-package OK");
    return;
  }

  console.error("docify verify assets|package …");
  process.exit(1);
}

async function runRelease() {
  const sub = args[1];
  const {
    planDocifyRelease,
    bumpDocifyPackages,
    publishDocifyPackagesOrdered,
    DOCIFY_PUBLISH_ORDER,
  } = await import("@x12i/docify-export");

  const rootIdx = args.indexOf("--root");
  const repoRoot =
    rootIdx >= 0 && args[rootIdx + 1]
      ? resolve(args[rootIdx + 1])
      : resolve(dirname(findConfig() || process.cwd()));

  // Prefer monorepo root when config is nested.
  let root = repoRoot;
  for (const candidate of [
    repoRoot,
    resolve(repoRoot, ".."),
    resolve(repoRoot, "../.."),
    process.cwd(),
  ]) {
    if (existsSync(join(candidate, "x12i-docify/packages/docify-core/package.json"))) {
      root = candidate;
      break;
    }
  }

  if (sub === "plan") {
    const plan = planDocifyRelease(root);
    console.log(JSON.stringify({ root, order: DOCIFY_PUBLISH_ORDER, ...plan }, null, 2));
    return;
  }

  if (sub === "bump") {
    const kindArg = args[2];
    const kind =
      kindArg === "major" || kindArg === "minor" || kindArg === "patch"
        ? kindArg
        : "patch";
    const filterIdx = args.indexOf("--filter");
    const filter = filterIdx >= 0 ? args[filterIdx + 1] : undefined;
    const result = bumpDocifyPackages(root, { kind, filter });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (sub === "publish") {
    const dryRun = args.includes("--dry-run");
    const result = publishDocifyPackagesOrdered({
      repoRoot: root,
      dryRun,
      log: console.log,
    });
    console.log(JSON.stringify(result, null, 2));
    if (result.failed) process.exit(1);
    return;
  }

  console.error("docify release plan|bump|publish");
  process.exit(1);
}

if (!cmd || cmd === "help" || cmd === "--help") {
  usage();
  process.exit(cmd ? 0 : 1);
}

if (cmd === "init") {
  const {
    libraryRootReadme,
    knowledgePackageReadme,
  } = await import("@x12i/docify-core");
  const dir = resolve(args[1] || "docs");
  const slug = basename(dir)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "product";
  const productName = slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  const knowledgePackage = `@scope/${slug}-docs`;
  mkdirSync(join(dir, "site-pages"), { recursive: true });
  mkdirSync(join(dir, "data"), { recursive: true });
  mkdirSync(join(dir, "concepts"), { recursive: true });
  mkdirSync(join(dir, "guides"), { recursive: true });
  mkdirSync(join(dir, "scenarios"), { recursive: true });
  mkdirSync(join(dir, "diagrams"), { recursive: true });
  mkdirSync(join(dir, "packages", `${slug}-docs`), { recursive: true });
  writeFileSync(
    join(dir, "data", "site.json"),
    JSON.stringify(
      {
        product: productName,
        brand: `${productName} · docs`,
        brandAccent: "docs",
        siteUrl: `https://docs.${slug}.example.com`,
        knowledgePackage,
      },
      null,
      2,
    ) + "\n",
  );
  writeFileSync(
    join(dir, "data", "catalog.json"),
    JSON.stringify(
      {
        roles: [
          {
            id: "developers",
            label: "Developers",
            tagline: "Build with the product",
            description: "Engineers integrating the product.",
          },
        ],
        families: [
          {
            id: "core",
            name: "Core",
            tagline: "Start here",
            description: "Foundational books",
            color: "#0f62fe",
          },
        ],
        books: [],
      },
      null,
      2,
    ) + "\n",
  );
  writeFileSync(
    join(dir, "data", "use-cases.json"),
    JSON.stringify({ useCases: [] }, null, 2) + "\n",
  );
  writeFileSync(
    join(dir, "README.md"),
    libraryRootReadme({ product: productName, knowledgePackage }),
  );
  writeFileSync(
    join(dir, "packages", `${slug}-docs`, "README.md"),
    knowledgePackageReadme({ product: productName, knowledgePackage }),
  );
  const configStub = {
    product: { name: productName, slug },
    content: { root: "." },
    build: { outputDir: "dist/web" },
    serve: { port: 4173, host: "127.0.0.1" },
    publish: {
      provider: "cloudflare-pages",
      projectName: slug,
      productionBranch: "main",
      hostname: { prefix: "docs", name: slug, domain: "example.com" },
      smokePaths: ["/", "/agent-manifest.json", "/assets/site.css", "/app.js"],
    },
  };
  writeFileSync(
    join(dir, "docify.config.json"),
    JSON.stringify(configStub, null, 2) + "\n",
  );
  console.log(`Initialized docs library at ${dir}`);
  console.log(`Wrote ${join(dir, "docify.config.json")}`);
  console.log(
    "READMEs: two-line Docify pointer only (root + packages/*-docs). Do not expand them into Docify manuals.",
  );
  console.log(
    "Next: set publish.accountId when wrangler whoami shows multiple accounts; prefer the Pages project that already serves the hostname.",
  );
  process.exit(0);
}

if (cmd === "scaffold") {
  const type = args[1];
  const id = args[2] || "new-item";

  if (type === "product-site") {
    const { cpSync } = await import("node:fs");
    const target = resolve(args[2] || join(process.cwd(), "product-site"));
    const here = dirname(fileURLToPath(import.meta.url));
    const scaffoldSrc = join(
      here,
      "..",
      "..",
      "docify-mini-site",
      "scaffold",
      "product-site",
    );
    if (!existsSync(scaffoldSrc)) {
      console.error(`Scaffold source missing: ${scaffoldSrc}`);
      process.exit(1);
    }
    mkdirSync(target, { recursive: true });
    cpSync(scaffoldSrc, target, { recursive: true });
    console.log(`Scaffolded product-site at ${target}`);
    console.log("Next:");
    console.log("  1. docify product-site derive .");
    console.log("  2. docify product-site review .");
    console.log("  3. Show the draft to the owner; ask approve / edit / replace");
    console.log("  4. docify product-site approve . --all --by <owner>");
    console.log("Placeholder copy cannot be published.");
    process.exit(0);
  }

  if (!type || !TEMPLATES[type]) {
    console.error(
      "scaffold type required: concept|guide|scenario|decision|diagram|plantuml|flow|visual|tutorial|product-site",
    );
    process.exit(1);
  }
  const root = contentRootFromArgs();
  const tpl = TEMPLATES[type]!(id);
  let dest: string;
  if (type === "diagram" || type === "flow") {
    mkdirSync(join(root, "diagrams"), { recursive: true });
    const diagramsPath = join(root, "diagrams", "diagrams.json");
    const existing = existsSync(diagramsPath)
      ? JSON.parse(readFileSync(diagramsPath, "utf8"))
      : { diagrams: [] };
    existing.diagrams = existing.diagrams || [];
    existing.diagrams.push(JSON.parse(tpl));
    writeFileSync(diagramsPath, JSON.stringify(existing, null, 2) + "\n");
    console.log(`Appended diagram ${id} to ${diagramsPath}`);
    process.exit(0);
  }
  if (type === "visual") {
    dest = join(root, "visuals", "visuals.json");
    mkdirSync(dirname(dest), { recursive: true });
    const existing = existsSync(dest)
      ? JSON.parse(readFileSync(dest, "utf8"))
      : { visuals: [] };
    existing.visuals = existing.visuals || [];
    existing.visuals.push(JSON.parse(tpl));
    writeFileSync(dest, JSON.stringify(existing, null, 2) + "\n");
    console.log(`Appended visual ${id} to ${dest}`);
    process.exit(0);
  }
  if (type === "plantuml") {
    mkdirSync(join(root, "diagrams"), { recursive: true });
    dest = join(root, "diagrams", `${id}.plantuml.md`);
    writeFileSync(dest, tpl);
    console.log(`Wrote ${dest}`);
    process.exit(0);
  }
  const dirMap: Record<string, string> = {
    concept: "concepts",
    guide: "guides",
    scenario: "scenarios",
    decision: "decisions",
    tutorial: "tutorials",
  };
  dest = join(root, dirMap[type]!, `${id}.md`);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, tpl);
  console.log(`Wrote ${dest}`);
  process.exit(0);
}

if (cmd === "product-site") {
  const sub = args[1];
  const {
    deriveProductSiteCopy,
    reviewProductSiteCopy,
    formatReviewTable,
    approveProductSiteCopy,
    driftProductSiteCopy,
  } = await import("@x12i/docify-export");
  const flag = (name: string) => args.includes(name);
  const flagVal = (name: string) => {
    const i = args.indexOf(name);
    return i >= 0 && args[i + 1] && !args[i + 1].startsWith("-")
      ? args[i + 1]
      : undefined;
  };
  const flagVals = (name: string) => {
    const out: string[] = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === name && args[i + 1] && !args[i + 1].startsWith("-")) {
        out.push(args[i + 1]!);
      }
    }
    return out;
  };
  const root = resolve(
    args[2] && !args[2].startsWith("-") ? args[2] : process.cwd(),
  );
  const asJson = flag("--json");

  if (sub === "derive") {
    const onlyRaw = flagVal("--only");
    const result = deriveProductSiteCopy({
      root,
      dryRun: flag("--dry-run"),
      force: flag("--force"),
      only: onlyRaw ? onlyRaw.split(",").map((s) => s.trim()) : undefined,
      id: flagVal("--id"),
    });
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      if (!result.ok) {
        console.error(result.error);
        process.exit(1);
      }
      for (const f of result.files) {
        console.log(
          `${f.action}\t${f.kind}/${f.id}\t${f.path}${f.backup ? `\tbackup:${f.backup}` : ""}`,
        );
      }
      console.log(
        `Derived ${result.files.length} record(s). Next: docify product-site review . — then show the owner and ask to approve/edit/replace.`,
      );
    }
    process.exit(result.ok ? 0 : 1);
  }

  if (sub === "review") {
    const result = reviewProductSiteCopy({
      root,
      kind: flagVal("--kind"),
    });
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(formatReviewTable(result.needingAttention));
      console.log(
        `\n${result.needingAttention.length} needing attention (${result.rows.length} total).`,
      );
    }
    process.exit(0);
  }

  if (sub === "approve") {
    const result = approveProductSiteCopy({
      root,
      all: flag("--all"),
      revoke: flag("--revoke"),
      kind: flagVal("--kind"),
      ids: flagVals("--id"),
      by: flagVal("--by"),
    });
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      for (const r of result.rows) {
        console.log(
          `${r.action}\t${r.kind}/${r.id}${r.reason ? `\t${r.reason}` : ""}${r.approvedBy ? `\tby:${r.approvedBy}` : ""}`,
        );
      }
    }
    const refused = result.rows.some((r) => r.action === "refused");
    process.exit(refused ? 1 : 0);
  }

  if (sub === "drift") {
    const result = driftProductSiteCopy({
      root,
      strict: flag("--strict"),
    });
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      for (const r of result.rows) {
        console.log(`${r.status}\t${r.kind}/${r.id}\t${r.filePath}`);
      }
      console.log(
        `\nstale=${result.stale.length} orphan=${result.orphan.length} fresh=${result.fresh.length}`,
      );
    }
    process.exit(result.ok ? 0 : 1);
  }

  console.error(
    "Usage: docify product-site derive|review|approve|drift [dir] [flags]",
  );
  process.exit(1);
}

if (cmd === "validate") {
  if (args[1] === "product-site") {
    const {
      loadProductSite,
      validateProductSite,
      resolveProductSiteRoot,
    } = await import("@x12i/docify-core");
    const { lintProductSiteCopy } = await import("@x12i/docify-export");
    const root = resolve(
      args[2] && !args[2].startsWith("-") ? args[2] : process.cwd(),
    );
    const strict = args.includes("--strict");
    const asJson = args.includes("--json");
    const model = loadProductSite(resolveProductSiteRoot(root));
    const result = validateProductSite(model);
    const lint = lintProductSiteCopy({ root, target: "build", strict });
    if (asJson) {
      console.log(JSON.stringify({ structural: result, copy: lint }, null, 2));
    } else {
      for (const w of result.warnings) console.warn(`WARN ${w.code}: ${w.message}`);
      for (const e of result.errors) console.error(`ERR  ${e.code}: ${e.message}`);
      for (const w of lint.warnings) {
        console.warn(`WARN ${w.ruleId}: ${w.message}${w.file ? ` (${w.file}${w.field ? `#${w.field}` : ""})` : ""}`);
      }
      for (const e of lint.errors) {
        console.error(`ERR  ${e.ruleId}: ${e.message}${e.file ? ` (${e.file}${e.field ? `#${e.field}` : ""})` : ""}`);
      }
    }
    if (!result.ok || !lint.ok) process.exit(1);
    console.log(`OK — product-site validated (${model.pages.length} pages)`);
    process.exit(0);
  }
  const tutorialsOnly = args[1] === "tutorials";
  const root = tutorialsOnly
    ? contentRootFromArgs(args[2] ? resolve(args[2]) : process.cwd())
    : contentRootFromArgs();
  const catalog = loadCatalog(join(root, "data", "catalog.json"));
  const useCases = loadUseCases(join(root, "data", "use-cases.json"));
  const seqPath = join(root, "data", "sequences.json");
  const sequences = existsSync(seqPath) ? loadSequences(seqPath) : undefined;
  const knowledge = loadKnowledgeLibrary(root);
  const strictTopics = args.includes("--strict-topics");
  const result = validateDocifyLibrary({
    catalog,
    useCases,
    sequences,
    knowledge,
    contentRoot: root,
    strictUnderstanding: true,
    strictTopics,
  });
  if (tutorialsOnly) {
    for (const t of knowledge.tutorials) {
      if (t.runnable && !t.verifyCommand) {
        result.warnings.push({
          level: "warning",
          code: "tutorial-verify",
          message: `Runnable tutorial ${t.id} missing verifyCommand`,
        });
      }
    }
  }
  for (const w of result.warnings) console.warn(`WARN ${w.code}: ${w.message}`);
  for (const e of result.errors) console.error(`ERR  ${e.code}: ${e.message}`);
  if (!result.ok) process.exit(1);
  console.log(`OK — validated ${root}`);
  process.exit(0);
}

if (cmd === "gaps") {
  const root = contentRootFromArgs();
  const knowledge = loadKnowledgeLibrary(root);
  const rows = topicClusterGaps(knowledge);
  const asJson = args.includes("--json");
  if (asJson) {
    console.log(JSON.stringify(rows, null, 2));
  } else {
    console.log(`Topic clusters for ${root}\n`);
    console.log(
      "concept\tcomplete\tguides\texamples\tproblem\twhy\tmental\thowItWorks",
    );
    for (const r of rows) {
      console.log(
        [
          r.conceptId,
          r.complete ? "yes" : "no",
          r.guideIds.join(",") || "-",
          r.exampleIds.join(",") || "-",
          r.hasProblem ? "y" : "n",
          r.hasWhy ? "y" : "n",
          r.hasMentalModel ? "y" : "n",
          r.hasHowItWorks ? "y" : "n",
        ].join("\t"),
      );
    }
    const incomplete = rows.filter((r) => !r.complete).length;
    console.log(
      `\n${rows.length} concepts — ${rows.length - incomplete} complete, ${incomplete} gaps`,
    );
  }
  process.exit(
    args.includes("--strict-topics") && rows.some((r) => !r.complete) ? 1 : 0,
  );
}

if (cmd === "graph") {
  const sub = args[1];
  const root = contentRootFromArgs();
  const knowledge = loadKnowledgeLibrary(root);
  let product = "docs";
  let useCases: { useCases: Array<{ id: string; title: string; goal?: string; expectedOutcome?: string; alsoSee?: string[] }> } =
    { useCases: [] };
  let books: Array<{ id: string; title: string; blurb?: string }> = [];
  try {
    const site = loadSiteConfig(join(root, "data", "site.json"));
    product = site.product;
  } catch {
    /* optional */
  }
  try {
    useCases = loadUseCases(join(root, "data", "use-cases.json"));
  } catch {
    /* optional */
  }
  try {
    books = loadCatalog(join(root, "data", "catalog.json")).books;
  } catch {
    /* optional */
  }
  const graph = buildAuthoredKnowledgeGraph({
    product,
    knowledge,
    useCases: useCases.useCases,
    books,
  });

  if (sub === "report" || sub === "emit") {
    const report = formatKnowledgeGraphReport(graph);
    if (sub === "report") {
      process.stdout.write(report);
      process.exit(0);
    }
    const outIdx = args.indexOf("--out");
    const outDir =
      outIdx >= 0 && args[outIdx + 1]
        ? resolve(args[outIdx + 1])
        : join(root, "dist", "bundle");
    mkdirSync(outDir, { recursive: true });
    mkdirSync(join(outDir, "agent"), { recursive: true });
    const json = JSON.stringify(graph, null, 2);
    writeFileSync(join(outDir, "GRAPH.json"), json);
    writeFileSync(join(outDir, "GRAPH_REPORT.md"), report);
    writeFileSync(join(outDir, "agent", "GRAPH.json"), json);
    writeFileSync(join(outDir, "agent", "GRAPH_REPORT.md"), report);
    console.log(
      `Wrote authored graph (${graph.stats.nodeCount} nodes, ${graph.stats.edgeCount} edges) → ${outDir}`,
    );
    process.exit(0);
  }
  if (sub === "query") {
    const q = args[2];
    if (!q) {
      console.error('Usage: docify graph query "<text>" [contentRoot]');
      process.exit(1);
    }
    const hits = queryKnowledgeGraph(graph, q);
    if (args.includes("--json")) {
      console.log(JSON.stringify(hits, null, 2));
    } else {
      for (const h of hits) {
        console.log(
          `${h.id}\t${h.type}\tdeg=${h.degree}\t${h.title}\t${h.summary.slice(0, 80)}`,
        );
      }
      console.log(`\n${hits.length} hit(s)`);
    }
    process.exit(0);
  }
  if (sub === "path") {
    const from = args[2];
    const to = args[3];
    if (!from || !to) {
      console.error("Usage: docify graph path <fromId> <toId> [contentRoot]");
      process.exit(1);
    }
    const path = pathInKnowledgeGraph(graph, from, to);
    if (!path) {
      console.error(`No path between ${from} and ${to}`);
      process.exit(1);
    }
    if (args.includes("--json")) {
      console.log(JSON.stringify(path, null, 2));
    } else {
      console.log(
        path
          .map((s, i) =>
            i === 0
              ? s.nodeId
              : ` -[${s.edge?.type || "edge"}]-> ${s.nodeId}`,
          )
          .join(""),
      );
      console.log(`\n${path.length - 1} hop(s)`);
    }
    process.exit(0);
  }
  console.error("Usage: docify graph emit|report|query|path …");
  process.exit(1);
}

if (cmd === "graphify") {
  const sub = args[1];
  const {
    checkGraphifyCli,
    runGraphifyExtract,
    suggestTopicsFromGraphify,
    writeGraphifySuggestionDrafts,
    resolveGraphifyConfig,
    defaultGraphifyOut,
  } = await import("@x12i/docify-export");

  if (sub === "check") {
    const c = checkGraphifyCli();
    console.log(JSON.stringify(c, null, 2));
    process.exit(c.available ? 0 : 1);
  }

  if (sub === "install-skill") {
    console.log(`Optional Graphify skill (code map for authoring machines only — not product truth):

  uv tool install graphifyy
  graphify install --project                 # or: graphify cursor install
  graphify install --project --platform agents

Then extract on a library or package:

  docify graphify extract
  # or
  graphify extract . --no-viz

Prefer product SEARCH.json / GRAPH.json / packs for product knowledge.
Use Graphify only for "how does the platform/code connect?" questions.
`);
    process.exit(0);
  }

  if (sub === "extract") {
    const cfgPath = findConfig();
    const contentRoot = cfgPath
      ? resolve(dirname(cfgPath), loadDocifyConfig(cfgPath).content.root)
      : process.cwd();
    const cfg = cfgPath ? loadDocifyConfig(cfgPath) : null;
    const gcfg = resolveGraphifyConfig(cfg, contentRoot);
    const pos = args.slice(2).filter((a) => !a.startsWith("-"));
    const roots = pos.length
      ? pos.map((p) => resolve(p))
      : gcfg.roots;
    const result = runGraphifyExtract({
      roots,
      cwd: contentRoot,
      noViz: true,
    });
    if (result.stdout) process.stdout.write(result.stdout);
    if (result.stderr) process.stderr.write(result.stderr);
    if (!result.ok) {
      console.error(
        result.code === 127
          ? result.stderr
          : `graphify extract failed (exit ${result.code})`,
      );
      process.exit(result.code === 127 ? 127 : 1);
    }
    console.log(`Graphify extract finished for: ${roots.join(", ")}`);
    process.exit(0);
  }

  if (sub === "suggest") {
    const root = contentRootFromArgs();
    const knowledge = loadKnowledgeLibrary(root);
    const cfgPath = findConfig();
    const cfg = cfgPath ? loadDocifyConfig(cfgPath) : null;
    const gcfg = resolveGraphifyConfig(cfg, root);
    const outFlag = args.indexOf("--graphify-out");
    const graphifyOut =
      outFlag >= 0 && args[outFlag + 1]
        ? resolve(args[outFlag + 1])
        : defaultGraphifyOut(root, gcfg.outDir);
    if (!existsSync(graphifyOut)) {
      console.error(
        `No Graphify output at ${graphifyOut}. Run: docify graphify extract (or graphify extract .)`,
      );
      process.exit(1);
    }
    const suggestions = suggestTopicsFromGraphify({
      knowledge,
      graphifyOut,
    });
    if (args.includes("--write")) {
      const written = writeGraphifySuggestionDrafts({
        contentRoot: root,
        suggestions,
      });
      console.log(
        `Wrote ${written.length} draft concept(s) under concepts/.graphify-suggestions/`,
      );
      for (const p of written) console.log(`  ${p}`);
    } else if (args.includes("--json")) {
      console.log(JSON.stringify(suggestions, null, 2));
    } else {
      console.log(
        `Suggestions from ${graphifyOut} vs authored knowledge (not product truth):\n`,
      );
      for (const s of suggestions) {
        console.log(`- ${s.id}\t${s.title}\t[${s.source}] ${s.reason}`);
      }
      console.log(
        `\n${suggestions.length} suggestion(s). Re-run with --write to draft placeholders.`,
      );
    }
    process.exit(0);
  }

  console.error(
    "Usage: docify graphify check|extract|suggest|install-skill …",
  );
  process.exit(1);
}

if (cmd === "publish") {
  if (args[1] === "product-site") {
    const { loadProductSite, resolveProductSiteRoot } = await import(
      "@x12i/docify-core"
    );
    const {
      checkProductSitePublishGate,
      createProductSitePublisher,
      verifyProductSiteAssets,
    } = await import("@x12i/docify-export");
    const action =
      args[2] && !args[2].startsWith("-") ? args[2] : "preflight";
    // dir may be args[3] when action present, or args[2] when action omitted and path given
    let root = process.cwd();
    if (args[3] && !args[3].startsWith("-")) {
      root = resolve(args[3]);
    } else if (
      args[2] &&
      !args[2].startsWith("-") &&
      ![
        "connect",
        "whoami",
        "setup",
        "preflight",
        "deploy",
        "status",
        "deployments",
        "rollback",
      ].includes(args[2])
    ) {
      root = resolve(args[2]);
    }
    root = resolve(root);
    const siteRoot = resolveProductSiteRoot(root);
    const model = loadProductSite(siteRoot);
    if (!model.config.publish.enabled) {
      console.error(
        "product-site publish is disabled (publish.enabled: false). Enable it in data/product-site.json.",
      );
      process.exit(1);
    }
    // connect/whoami do not need the copy gate or a built dist
    const skipGate = action === "connect" || action === "whoami";
    if (!skipGate) {
      const gate = checkProductSitePublishGate(root);
      if (!gate.ok) {
        console.error("Publish blocked — unapproved or invalid copy:");
        for (const b of gate.blockers) {
          console.error(`  - ${b.kind}/${b.id}: ${b.reason}`);
        }
        console.error(gate.remediation);
        process.exit(1);
      }
    }
    const distDir = join(root, "dist", "product-site");
    const adopt = args.includes("--adopt");
    const publisher = createProductSitePublisher(model, distDir, {
      adoptExistingProject: adopt || undefined,
    });

    if (action === "connect") {
      console.log(JSON.stringify(await publisher.connect(), null, 2));
      process.exit(0);
    }
    if (action === "whoami") {
      console.log(JSON.stringify(await publisher.whoami(), null, 2));
      process.exit(0);
    }
    if (action === "setup") {
      console.log(JSON.stringify(await publisher.setup(), null, 2));
      process.exit(0);
    }
    if (action === "preflight") {
      const assets = verifyProductSiteAssets(distDir);
      if (!assets.ok) {
        console.error("Missing product-site assets (build first):");
        for (const m of assets.missing) console.error(`  - ${m}`);
        process.exit(1);
      }
      const result = publisher.preflight();
      console.log(JSON.stringify(result, null, 2));
      if (String(result.status).includes("fail")) process.exit(1);
      process.exit(0);
    }
    if (action === "status") {
      console.log(JSON.stringify(await publisher.getStatus(), null, 2));
      process.exit(0);
    }
    if (action === "deployments") {
      console.log(JSON.stringify(await publisher.listDeployments(), null, 2));
      process.exit(0);
    }
    if (action === "rollback") {
      const id = args[3] && !args[3].startsWith("-") ? args[3] : args[4];
      if (!id || id.startsWith("-")) {
        console.error(
          "docify publish product-site rollback <deployment-id> [dir]",
        );
        process.exit(1);
      }
      console.log(
        JSON.stringify(await publisher.rollbackDeployment(id), null, 2),
      );
      process.exit(0);
    }
    if (action === "deploy") {
      const assets = verifyProductSiteAssets(distDir);
      if (!assets.ok) {
        console.error("Missing product-site assets (build first):");
        for (const m of assets.missing) console.error(`  - ${m}`);
        process.exit(1);
      }
      const preview = args.includes("--preview");
      const branchIdx = args.indexOf("--branch");
      const branch = branchIdx >= 0 ? args[branchIdx + 1] : undefined;
      const result = await publisher.publish({ preview, branch });
      console.log(JSON.stringify(result, null, 2));
      if (String(result.status).includes("fail")) process.exit(1);
      process.exit(0);
    }
    console.error(
      "Usage: docify publish product-site connect|whoami|setup|preflight|deploy|status|deployments|rollback [dir]",
    );
    process.exit(1);
  }
  await runPublish();
  process.exit(0);
}

if (cmd === "serve") {
  if (args[1] === "product-site") {
    const { buildProductSite, serveProductSite } = await import(
      "@x12i/docify-export"
    );
    const { resolveProductSiteRoot } = await import("@x12i/docify-core");
    const root = resolve(
      args[2] && !args[2].startsWith("-") ? args[2] : process.cwd(),
    );
    const siteRoot = resolveProductSiteRoot(root);
    const outDir = join(root, "dist", "product-site");
    if (!existsSync(join(outDir, "index.html")) || args.includes("--rebuild")) {
      process.env.DOCIFY_PLANTUML_STUB ||= "1";
      buildProductSite({ root: siteRoot, outDir });
    }
    const portIdx = args.indexOf("--port");
    const port = portIdx >= 0 ? Number(args[portIdx + 1]) : 4175;
    const { url } = await serveProductSite({
      distDir: outDir,
      port,
      open: !args.includes("--no-open"),
      smoke: !args.includes("--no-smoke"),
    });
    console.log(`Product mini-site → ${url}`);
    await new Promise(() => {});
  }
  await runServe();
  // Server child owns process lifetime — do not fall through to usage().
  await new Promise(() => {});
}

if (cmd === "verify") {
  if (args[1] === "product-site") {
    const { verifyProductSiteAssets } = await import("@x12i/docify-export");
    const dist =
      args[2] && !args[2].startsWith("-")
        ? resolve(args[2])
        : resolve(process.cwd(), "dist", "product-site");
    const report = verifyProductSiteAssets(dist);
    if (!report.ok) {
      console.error("Missing product-site assets:");
      for (const m of report.missing) console.error(`  - ${m}`);
      process.exit(1);
    }
    console.log("Product-site assets OK");
    process.exit(0);
  }
  await runVerify();
  process.exit(0);
}

if (cmd === "release") {
  await runRelease();
  process.exit(0);
}

if (cmd === "build") {
  if (args[1] === "product-site") {
    const { buildProductSite, verifyProductSiteAssets } = await import(
      "@x12i/docify-export"
    );
    const { resolveProductSiteRoot } = await import("@x12i/docify-core");
    const root = resolve(
      args[2] && !args[2].startsWith("-") ? args[2] : process.cwd(),
    );
    const siteRoot = resolveProductSiteRoot(root);
    const outDir = join(root, "dist", "product-site");
    process.env.DOCIFY_PLANTUML_STUB ||= "1";
    const result = buildProductSite({ root: siteRoot, outDir });
    const verify = verifyProductSiteAssets(outDir);
    if (!verify.ok) {
      console.error("Missing assets:", verify.missing.join(", "));
      process.exit(1);
    }
    console.log(`Built product-site (${result.pages} pages) → ${outDir}`);
    process.exit(0);
  }
  const root = contentRootFromArgs();
  const { buildDocifyLibrary } = await import("@x12i/docify-export");
  const outDir = join(root, "dist", "bundle");
  await buildDocifyLibrary({
    contentRoot: root,
    outDir,
    tryPdf: false,
  });
  console.log(`Built ${outDir}`);
  process.exit(0);
}

if (cmd === "pack" || cmd === "export") {
  console.log(
    `${cmd}: build the content bundle + knowledge package, then npm publish the product docs package. Use: docify build && docify verify package && docify release publish`,
  );
  process.exit(0);
}

// Optional knowledge SDK passthrough
try {
  const here = dirname(fileURLToPath(import.meta.url));
  const dogfood = join(here, "index.js");
  if (existsSync(dogfood) && ["use-case", "book", "list-use-cases", "list-books"].includes(cmd)) {
    const { docify } = await import("./index.js");
    if (cmd === "list-use-cases") {
      for (const uc of docify.listUseCases()) console.log(`${uc.id}\t${uc.title}`);
      process.exit(0);
    }
    if (cmd === "list-books") {
      for (const b of docify.listBooks()) {
        console.log(`${b.id}\t${b.title}\t${b.audiences.join(",")}`);
      }
      process.exit(0);
    }
    if (cmd === "use-case") {
      const id = args[1];
      const md = docify.getUseCaseMarkdown(id);
      if (!md) {
        console.error(`Unknown use case: ${id}`);
        process.exit(1);
      }
      process.stdout.write(md);
      process.exit(0);
    }
    if (cmd === "book") {
      const id = args[1];
      const audience = args[2] as "developers" | "builders";
      const md = docify.getBookMarkdown(id, audience);
      if (!md) {
        console.error(`Unknown book/audience: ${id} ${audience}`);
        process.exit(1);
      }
      process.stdout.write(md);
      process.exit(0);
    }
  }
} catch {
  // ignore
}

usage();
process.exit(1);
