import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export type PackageCheckReport = {
  ok: boolean;
  missing: string[];
  bundleDir: string;
};

function hasPacks(dir: string): boolean {
  if (!existsSync(dir)) return false;
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (!statSync(abs).isDirectory()) continue;
    if (existsSync(join(abs, "PACK.md")) && existsSync(join(abs, "pack.json"))) {
      return true;
    }
    if (hasPacks(abs)) return true;
  }
  return false;
}

/**
 * Fail when a built bundle is missing the open-Markdown contract artifacts
 * agents rely on (INDEX.md, SEARCH.json, packs, search/explore pages).
 */
export function checkPackageCompleteness(bundleDir: string): PackageCheckReport {
  const agent = join(bundleDir, "agent");
  const required = [
    join(bundleDir, "agent-manifest.json"),
    join(bundleDir, "INDEX.md"),
    join(bundleDir, "SEARCH.json"),
    join(bundleDir, "GRAPH.json"),
    join(bundleDir, "GRAPH_REPORT.md"),
    join(agent, "INDEX.md"),
    join(agent, "SEARCH.json"),
    join(agent, "GRAPH.json"),
    join(agent, "GRAPH_REPORT.md"),
    join(agent, "indexes", "concepts.json"),
    join(agent, "indexes", "guides.json"),
    join(bundleDir, "search.html"),
    join(bundleDir, "explore.html"),
    join(bundleDir, "knowledge.json"),
    join(bundleDir, "downloads", "library", "all.md"),
  ];

  const missing = required.filter((p) => !existsSync(p));
  if (!hasPacks(join(agent, "packs"))) {
    missing.push(join(agent, "packs", "<type>/<id>/PACK.md"));
  }

  return { ok: missing.length === 0, missing, bundleDir };
}
