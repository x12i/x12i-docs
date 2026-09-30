import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { SiteConfig } from "@x12i/docify-core";

export type DocsStamp = {
  packageVersion?: string;
  generatedAt: string;
  platformVersion?: string;
};

type PkgJson = { name?: string; version?: string };

function readPkg(path: string): PkgJson | null {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf8")) as PkgJson;
  } catch {
    return null;
  }
}

/**
 * Resolve the knowledge package semver from contentRoot/packages/<name>/package.json
 * (or contentRoot/package.json) whose name matches site.knowledgePackage.
 */
export function resolveKnowledgePackageVersion(
  contentRoot: string,
  knowledgePackage: string,
): string | undefined {
  const rootPkg = readPkg(join(contentRoot, "package.json"));
  if (rootPkg?.name === knowledgePackage && rootPkg.version) {
    return rootPkg.version;
  }
  const packagesDir = join(contentRoot, "packages");
  if (!existsSync(packagesDir)) return undefined;
  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const pkg = readPkg(join(packagesDir, entry.name, "package.json"));
    if (pkg?.name === knowledgePackage && pkg.version) return pkg.version;
  }
  return undefined;
}

/** Read @x12i/docify-export's own package.json version. */
export function resolvePlatformVersion(): string | undefined {
  const here = dirname(fileURLToPath(import.meta.url));
  return readPkg(join(here, "..", "package.json"))?.version;
}

export type ResolveDocsStampOptions = {
  contentRoot: string;
  site: SiteConfig;
  /** Override ISO timestamp (defaults to now). */
  generatedAt?: string;
  /** Override package version (defaults to resolve from contentRoot). */
  packageVersion?: string;
  /** Override platform version. */
  platformVersion?: string;
};

export function resolveDocsStamp(opts: ResolveDocsStampOptions): DocsStamp {
  const generatedAt = opts.generatedAt ?? new Date().toISOString();
  const packageVersion =
    opts.packageVersion ??
    opts.site.packageVersion ??
    resolveKnowledgePackageVersion(opts.contentRoot, opts.site.knowledgePackage);
  const platformVersion =
    opts.platformVersion ??
    opts.site.platformVersion ??
    resolvePlatformVersion();
  return { packageVersion, generatedAt, platformVersion };
}

/** Merge stamp fields onto a site config for site.json + HTML render. */
export function stampSiteConfig(site: SiteConfig, stamp: DocsStamp): SiteConfig {
  return {
    ...site,
    ...(stamp.packageVersion ? { packageVersion: stamp.packageVersion } : {}),
    updatedAt: stamp.generatedAt,
    ...(stamp.platformVersion ? { platformVersion: stamp.platformVersion } : {}),
  };
}
