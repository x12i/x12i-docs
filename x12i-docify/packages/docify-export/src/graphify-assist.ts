import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { DocifyConfig, KnowledgeLibrary } from "@x12i/docify-core";

export type GraphifyCheckResult = {
  available: boolean;
  path?: string;
  version?: string;
  installHint: string;
};

const INSTALL_HINT =
  "uv tool install graphifyy  # package is graphifyy; CLI command is graphify";

/** Detect external graphify CLI (graphifyy package). Never a hard dependency. */
export function checkGraphifyCli(): GraphifyCheckResult {
  const probe = spawnSync("graphify", ["--help"], {
    encoding: "utf8",
    timeout: 15_000,
  });
  if (probe.error || probe.status !== 0) {
    return { available: false, installHint: INSTALL_HINT };
  }
  const which = spawnSync("which", ["graphify"], { encoding: "utf8" });
  const path =
    which.status === 0 ? which.stdout.trim().split("\n")[0] : undefined;
  const ver = spawnSync("graphify", ["--version"], {
    encoding: "utf8",
    timeout: 10_000,
  });
  const version =
    ver.status === 0 ? ver.stdout.trim() || ver.stderr.trim() : undefined;
  return {
    available: true,
    path,
    version,
    installHint: INSTALL_HINT,
  };
}

export type GraphifyExtractOptions = {
  roots: string[];
  cwd: string;
  outDir?: string;
  noViz?: boolean;
};

export function runGraphifyExtract(
  opts: GraphifyExtractOptions,
): { ok: boolean; code: number | null; stdout: string; stderr: string } {
  const check = checkGraphifyCli();
  if (!check.available) {
    return {
      ok: false,
      code: 127,
      stdout: "",
      stderr: `graphify not found. ${INSTALL_HINT}\n`,
    };
  }
  const args = ["extract", ...opts.roots];
  if (opts.noViz !== false) args.push("--no-viz");
  if (opts.outDir) {
    // graphify uses graphify-out by convention in cwd; change cwd when needed
  }
  const result = spawnSync("graphify", args, {
    cwd: opts.cwd,
    encoding: "utf8",
    timeout: 600_000,
  });
  return {
    ok: result.status === 0,
    code: result.status,
    stdout: result.stdout || "",
    stderr: result.stderr || "",
  };
}

export type GraphifySuggestion = {
  id: string;
  title: string;
  reason: string;
  source: "god-node" | "community" | "graphify-node";
};

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "topic";
}

function loadGraphifyNodes(graphifyOut: string): Array<{
  id?: string;
  label?: string;
  name?: string;
  title?: string;
  type?: string;
  degree?: number;
}> {
  const graphPath = join(graphifyOut, "graph.json");
  if (!existsSync(graphPath)) return [];
  try {
    const raw = JSON.parse(readFileSync(graphPath, "utf8")) as {
      nodes?: Array<Record<string, unknown>>;
      /** some builds nest under graph */
      graph?: { nodes?: Array<Record<string, unknown>> };
    };
    const nodes = raw.nodes ?? raw.graph?.nodes ?? [];
    return nodes.map((n) => ({
      id: typeof n.id === "string" ? n.id : undefined,
      label:
        typeof n.label === "string"
          ? n.label
          : typeof n.name === "string"
            ? n.name
            : typeof n.title === "string"
              ? n.title
              : undefined,
      name: typeof n.name === "string" ? n.name : undefined,
      title: typeof n.title === "string" ? n.title : undefined,
      type: typeof n.type === "string" ? n.type : undefined,
      degree: typeof n.degree === "number" ? n.degree : undefined,
    }));
  } catch {
    return [];
  }
}

function parseGodNodesFromReport(reportPath: string): string[] {
  if (!existsSync(reportPath)) return [];
  const text = readFileSync(reportPath, "utf8");
  const lines = text.split("\n");
  const out: string[] = [];
  let inSection = false;
  for (const line of lines) {
    if (/^#+\s*god\s*nodes/i.test(line) || /most.?connected/i.test(line)) {
      inSection = true;
      continue;
    }
    if (inSection && /^#+\s/.test(line)) break;
    if (!inSection) continue;
    const m =
      /^\s*[-*]\s+\**`?([^`*\s]+)`?|\s*[-*]\s+\*\*([^*]+)\*\*|\s*[-*]\s+(.+)/.exec(
        line,
      );
    if (m) {
      const name = (m[1] || m[2] || m[3] || "").trim().replace(/:$/, "");
      if (name && name.length < 80) out.push(name);
    }
  }
  return out.slice(0, 40);
}

/**
 * Diff external Graphify map against authored Docify knowledge.
 * Never invents product truth — suggestions only until authors approve.
 */
export function suggestTopicsFromGraphify(opts: {
  knowledge: KnowledgeLibrary;
  graphifyOut: string;
  limit?: number;
}): GraphifySuggestion[] {
  const authored = new Set<string>();
  const titles = new Set<string>();
  for (const c of opts.knowledge.concepts) {
    authored.add(c.id.toLowerCase());
    titles.add(c.title.toLowerCase());
  }
  for (const g of opts.knowledge.guides) {
    authored.add(g.id.toLowerCase());
    titles.add(g.title.toLowerCase());
  }
  for (const e of opts.knowledge.examples) {
    authored.add(e.id.toLowerCase());
  }

  const suggestions: GraphifySuggestion[] = [];
  const seen = new Set<string>();

  const push = (s: GraphifySuggestion) => {
    const key = s.id.toLowerCase();
    if (seen.has(key) || authored.has(key) || titles.has(s.title.toLowerCase()))
      return;
    seen.add(key);
    suggestions.push(s);
  };

  for (const name of parseGodNodesFromReport(
    join(opts.graphifyOut, "GRAPH_REPORT.md"),
  )) {
    const id = slugify(name);
    push({
      id,
      title: name,
      reason: "Listed as a high-connectivity (god) node in Graphify report",
      source: "god-node",
    });
  }

  const nodes = loadGraphifyNodes(opts.graphifyOut)
    .filter((n) => (n.label || n.name || n.title || n.id) && (n.degree ?? 1) >= 2)
    .sort((a, b) => (b.degree ?? 0) - (a.degree ?? 0));

  for (const n of nodes) {
    const title = n.label || n.name || n.title || n.id || "";
    const id = slugify(String(n.id || title));
    push({
      id,
      title: String(title),
      reason: `Graphify node${n.degree != null ? ` degree ${n.degree}` : ""} has no matching authored concept/guide id`,
      source: "graphify-node",
    });
  }

  return suggestions.slice(0, opts.limit ?? 30);
}

/** Write scaffold draft concept stubs (unapproved suggestions only). */
export function writeGraphifySuggestionDrafts(opts: {
  contentRoot: string;
  suggestions: GraphifySuggestion[];
}): string[] {
  const dir = join(opts.contentRoot, "concepts", ".graphify-suggestions");
  mkdirSync(dir, { recursive: true });
  const written: string[] = [];
  for (const s of opts.suggestions) {
    const path = join(dir, `${s.id}.md`);
    if (existsSync(path)) continue;
    const body = `---
id: ${s.id}
type: concept
title: ${JSON.stringify(s.title)}
summary: "DRAFT suggestion from code map — not product truth until reviewed."
problem: ""
why: ""
mentalModel: ""
audiences: [developers]
guideIds: []
exampleIds: []
related: []
tags: [graphify-suggestion, draft]
copyStatus: placeholder
---

# ${s.title}

## What is

_TODO: review Graphify signal and author real definition._

## Authoring note

- Source: ${s.source}
- Reason: ${s.reason}
- Do **not** treat code-map nodes as product knowledge without evidence and owner review.
- When ready: move to \`concepts/${s.id}.md\` or data/concepts.json and run \`docify validate\`.
`;
    writeFileSync(path, body);
    written.push(path);
  }
  return written;
}

export function resolveGraphifyConfig(
  config: DocifyConfig | null,
  contentRoot: string,
): {
  enabled: boolean;
  roots: string[];
  outDir: string;
  commitArtifact: boolean;
} {
  const g = config?.graphify;
  return {
    enabled: Boolean(g?.enabled),
    roots: (g?.roots?.length ? g.roots : ["."]).map((r) =>
      r.startsWith("/") ? r : resolve(contentRoot, r),
    ),
    outDir: resolve(contentRoot, g?.outDir ?? "graphify-out"),
    commitArtifact: Boolean(g?.commitArtifact),
  };
}

/** Ensure graphify-out exists after extract for suggest. */
export function defaultGraphifyOut(cwd: string, configured?: string): string {
  const candidates = [
    configured,
    join(cwd, "graphify-out"),
    join(dirname(cwd), "graphify-out"),
  ].filter(Boolean) as string[];
  for (const c of candidates) {
    if (existsSync(c) && statSync(c).isDirectory()) return c;
  }
  return join(cwd, "graphify-out");
}

export function listGraphifyOutFiles(outDir: string): string[] {
  if (!existsSync(outDir)) return [];
  return readdirSync(outDir).filter((n) => !n.startsWith("."));
}
