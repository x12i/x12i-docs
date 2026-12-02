import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Default dependency order for publishing Docify platform + product knowledge
 * packages. Agents must not invent a different order.
 */
export const DOCIFY_PUBLISH_ORDER = [
  "x12i-docify/packages/docify-core",
  "x12i-docify/packages/docify-theme",
  "x12i-docify/packages/docify-web",
  "x12i-docify/packages/docify-render",
  "x12i-docify/packages/docify-screenshots",
  "x12i-docify/packages/docify-product-site",
  "x12i-docify/packages/docify-export",
  "x12i-docify/packages/docify-sdk",
  "x12i-docify/packages/docifier-reader",
  "x12i-docify/packages/docifier",
  "x12i-docify/packages/docify",
  "x12i-docify/packages/docify-docs",
  "memorix-docs/packages/memorix-docs",
  "knowx-docs/packages/knowx-docs",
  "opx-docs/packages/opx-docs",
] as const;

export type PackageRef = {
  dir: string;
  name: string;
  version: string;
};

function readPkg(pkgPath: string): PackageRef {
  const j = JSON.parse(readFileSync(join(pkgPath, "package.json"), "utf8")) as {
    name: string;
    version: string;
  };
  return { dir: pkgPath, name: j.name, version: j.version };
}

function bumpSemver(version: string, kind: "patch" | "minor" | "major"): string {
  const parts = version.split(".").map((n) => Number(n));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    throw new Error(`Cannot bump non-semver version: ${version}`);
  }
  let [maj, min, pat] = parts as [number, number, number];
  if (kind === "major") {
    maj += 1;
    min = 0;
    pat = 0;
  } else if (kind === "minor") {
    min += 1;
    pat = 0;
  } else {
    pat += 1;
  }
  return `${maj}.${min}.${pat}`;
}

export type ReleasePlan = {
  packages: PackageRef[];
  alreadyPublished: string[];
  toPublish: PackageRef[];
};

/**
 * List what would be published for the current workspace versions.
 */
export function planDocifyRelease(
  repoRoot: string,
  order: readonly string[] = DOCIFY_PUBLISH_ORDER,
): ReleasePlan {
  const packages = order.map((rel) => readPkg(join(repoRoot, rel)));
  const alreadyPublished: string[] = [];
  const toPublish: PackageRef[] = [];

  for (const pkg of packages) {
    const check = spawnSync(
      "npm",
      ["view", `${pkg.name}@${pkg.version}`, "version"],
      { encoding: "utf8" },
    );
    if (check.status === 0 && (check.stdout || "").trim()) {
      alreadyPublished.push(`${pkg.name}@${pkg.version}`);
    } else {
      toPublish.push(pkg);
    }
  }

  return { packages, alreadyPublished, toPublish };
}

export type BumpResult = {
  changed: { name: string; from: string; to: string; dir: string }[];
};

/**
 * Bump package.json versions for selected packages. Does not publish.
 */
export function bumpDocifyPackages(
  repoRoot: string,
  opts: {
    kind?: "patch" | "minor" | "major";
    /** Relative package dirs; defaults to all in DOCIFY_PUBLISH_ORDER. */
    packages?: string[];
    /** Only bump packages whose name matches (substring). */
    filter?: string;
  } = {},
): BumpResult {
  const kind = opts.kind ?? "patch";
  const dirs = opts.packages ?? [...DOCIFY_PUBLISH_ORDER];
  const changed: BumpResult["changed"] = [];

  for (const rel of dirs) {
    const pkgPath = join(repoRoot, rel);
    if (!existsSync(join(pkgPath, "package.json"))) continue;
    const pkg = readPkg(pkgPath);
    if (opts.filter && !pkg.name.includes(opts.filter)) continue;
    const next = bumpSemver(pkg.version, kind);
    const j = JSON.parse(readFileSync(join(pkgPath, "package.json"), "utf8"));
    j.version = next;
    writeFileSync(join(pkgPath, "package.json"), `${JSON.stringify(j, null, 2)}\n`);
    changed.push({ name: pkg.name, from: pkg.version, to: next, dir: rel });
  }

  return { changed };
}

export type PublishOrderedOptions = {
  repoRoot: string;
  order?: readonly string[];
  /** Run npm pack cleanliness check before each publish. */
  assertClean?: (pkgDir: string) => void;
  /** Skip packages already on the registry at this version. Default true. */
  skipExisting?: boolean;
  dryRun?: boolean;
  log?: (message: string) => void;
  run?: (
    command: string,
    args: string[],
    cwd: string,
  ) => { status: number | null; stdout: string; stderr: string };
};

export type PublishOrderedResult = {
  published: string[];
  skipped: string[];
  failed?: string;
};

function defaultRun(command: string, args: string[], cwd: string) {
  const r = spawnSync(command, args, { cwd, encoding: "utf8", stdio: "pipe" });
  return {
    status: r.status,
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
  };
}

/**
 * Publish packages in dependency order. Used by `docify release publish` and
 * `scripts/publish-docify.sh`. Agents must not hand-roll an alternate order.
 */
export function publishDocifyPackagesOrdered(
  opts: PublishOrderedOptions,
): PublishOrderedResult {
  const log = opts.log ?? console.log;
  const run = opts.run ?? defaultRun;
  const order = opts.order ?? DOCIFY_PUBLISH_ORDER;
  const published: string[] = [];
  const skipped: string[] = [];

  for (const rel of order) {
    const pkgPath = join(opts.repoRoot, rel);
    const pkg = readPkg(pkgPath);
    const id = `${pkg.name}@${pkg.version}`;
    log(`\n=== Publishing ${id} ===`);

    if (opts.skipExisting !== false) {
      const check = run("npm", ["view", `${pkg.name}@${pkg.version}`, "version"], opts.repoRoot);
      if (check.status === 0 && check.stdout.trim()) {
        log(`Already on registry: ${id} — skip`);
        skipped.push(id);
        continue;
      }
    }

    if (opts.assertClean) opts.assertClean(pkgPath);

    const j = JSON.parse(readFileSync(join(pkgPath, "package.json"), "utf8")) as {
      scripts?: Record<string, string>;
    };
    if (j.scripts?.build) {
      const b = run("npm", ["run", "build"], pkgPath);
      if (b.status !== 0) {
        return {
          published,
          skipped,
          failed: `build failed for ${id}: ${b.stderr || b.stdout}`,
        };
      }
    }
    if (j.scripts?.test) {
      const t = run("npm", ["test"], pkgPath);
      if (t.status !== 0) {
        return {
          published,
          skipped,
          failed: `test failed for ${id}: ${t.stderr || t.stdout}`,
        };
      }
    }

    if (opts.dryRun) {
      log(`dry-run: would publish ${id}`);
      published.push(id);
      continue;
    }

    const p = run("npm", ["publish", "--access", "public"], pkgPath);
    if (p.status !== 0) {
      return {
        published,
        skipped,
        failed: `publish failed for ${id}: ${p.stderr || p.stdout}`,
      };
    }
    published.push(id);
  }

  return { published, skipped };
}
