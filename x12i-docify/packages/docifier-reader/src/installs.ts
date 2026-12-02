import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { globalDocifierDir } from "./center-env.js";

export type InstalledPackage = {
  name: string;
  version?: string;
  slug?: string;
};

export type InstallFile = {
  packages: InstalledPackage[];
};

export type PublishedPackage = {
  name: string;
  slug: string;
  version: string;
};

export function compareVersions(a: string, b: string): number {
  const parts = (value: string) =>
    value.split(/[.+-]/).map((part) => (/^\d+$/.test(part) ? Number(part) : part));
  const left = parts(a);
  const right = parts(b);
  const count = Math.max(left.length, right.length);
  for (let index = 0; index < count; index += 1) {
    const av = left[index] ?? 0;
    const bv = right[index] ?? 0;
    if (av === bv) continue;
    if (typeof av === "number" && typeof bv === "number") return av - bv;
    return String(av).localeCompare(String(bv));
  }
  return 0;
}

export function latestVersion(versions: string[]): string | undefined {
  if (!versions.length) return undefined;
  return [...versions].sort(compareVersions).at(-1);
}

export function splitPackageSpec(spec: string): { name: string; version?: string } {
  const at = spec.lastIndexOf("@");
  if (at > 0 && /^[0-9]/.test(spec.slice(at + 1))) {
    return { name: spec.slice(0, at), version: spec.slice(at + 1) };
  }
  return { name: spec };
}

export function readInstallFile(path: string): InstallFile {
  if (!existsSync(path)) return { packages: [] };
  try {
    const parsed = JSON.parse(readFileSync(path, "utf8")) as InstallFile;
    return { packages: Array.isArray(parsed.packages) ? parsed.packages : [] };
  } catch {
    return { packages: [] };
  }
}

export function writeInstallFile(path: string, packages: InstalledPackage[]): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify({ packages }, null, 2)}\n`, "utf8");
}

export function globalInstallPath(home = homedir()): string {
  return join(globalDocifierDir(home), "packages.json");
}

/** Walk parents for `.docifier/packages.json`. */
export function findProjectInstall(start: string): string | undefined {
  let dir = resolve(start);
  const root = resolve(dir, "/");
  for (;;) {
    const candidate = join(dir, ".docifier", "packages.json");
    if (existsSync(candidate)) return candidate;
    const parent = dirname(dir);
    if (parent === dir || dir === root) return undefined;
    dir = parent;
  }
}

export function projectInstallPath(cwd: string): string {
  return findProjectInstall(cwd) ?? join(resolve(cwd), ".docifier", "packages.json");
}

export function upsertInstall(packages: InstalledPackage[], entry: InstalledPackage): InstalledPackage[] {
  const next = packages.filter((item) => item.name !== entry.name && item.slug !== entry.slug);
  next.push(entry);
  return next;
}

export function removeInstall(packages: InstalledPackage[], nameOrSlug: string): InstalledPackage[] {
  return packages.filter((item) => item.name !== nameOrSlug && item.slug !== nameOrSlug);
}

function matches(entry: InstalledPackage, published: PublishedPackage): boolean {
  return entry.name === published.name || (Boolean(entry.slug) && entry.slug === published.slug);
}

/**
 * Project pin, then global pin, then the newest published version of that package.
 */
export function resolveInstalled(
  nameOrSlug: string,
  options: {
    project?: InstalledPackage[];
    global?: InstalledPackage[];
    published: PublishedPackage[];
  },
): PublishedPackage | undefined {
  const published = options.published.filter(
    (item) => item.name === nameOrSlug || item.slug === nameOrSlug,
  );
  const pin = [...(options.project ?? []), ...(options.global ?? [])].find(
    (item) => item.name === nameOrSlug || item.slug === nameOrSlug,
  );
  if (pin?.version) {
    const exact = published.find((item) => matches(pin, item) && item.version === pin.version);
    if (exact) return exact;
    if (pin.slug || published[0]) {
      return {
        name: pin.name,
        slug: pin.slug ?? published[0]?.slug ?? pin.name,
        version: pin.version,
      };
    }
  }
  const versions = published.map((item) => item.version);
  const version = latestVersion(versions);
  if (!version) {
    if (!pin) return undefined;
    return { name: pin.name, slug: pin.slug ?? pin.name, version: pin.version ?? "0.0.0" };
  }
  return published.find((item) => item.version === version);
}
