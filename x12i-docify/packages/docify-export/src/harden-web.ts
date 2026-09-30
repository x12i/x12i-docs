import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative, resolve } from "node:path";
import { fileProtocolGuardScript, SERVE_GUARD_MARKER } from "@x12i/docify-render";

/** Shell assets every Docify site must serve. Agents must not invent another list. */
export const REQUIRED_SHELL_ASSETS = [
  "assets/site.css",
  "assets/extras.css",
  "app.js",
] as const;

function htmlFiles(dir: string, acc: string[] = []): string[] {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) htmlFiles(abs, acc);
    else if (name.endsWith(".html")) acc.push(abs);
  }
  return acc;
}

/**
 * Adds the file:// serve notice to every page in a built web tree, including
 * static shells that are copied in rather than rendered. Pages whose assets are
 * all relative (book documents) load correctly from disk and are left alone.
 */
export function injectServeGuard(
  webDir: string,
  opts: { serveCommand?: string; projectDir?: string } = {},
): { injected: string[]; skipped: string[] } {
  const guard = fileProtocolGuardScript(opts);
  const injected: string[] = [];
  const skipped: string[] = [];

  const existing = new RegExp(
    `<script data-docify-guard="${SERVE_GUARD_MARKER}">[\\s\\S]*?</script>`,
  );

  for (const file of htmlFiles(webDir)) {
    const html = readFileSync(file, "utf8");
    const rel = relative(webDir, file);
    const needsGuard = refsFrom(html).some((r) => r.ref.startsWith("/"));
    if (!needsGuard || !html.includes("</head>") || html.includes(guard)) {
      skipped.push(rel);
      continue;
    }
    // Render-time guards carry no product context; restamp them with this build's.
    const next = existing.test(html)
      ? html.replace(existing, guard)
      : html.replace("</head>", `${guard}\n</head>`);
    writeFileSync(file, next);
    injected.push(rel);
  }

  return { injected, skipped };
}

export type AssetKind = "style" | "script" | "image";

export type AssetIssue = {
  page: string;
  ref: string;
  kind: AssetKind;
  reason: "missing" | "empty";
};

export type WebAssetReport = {
  ok: boolean;
  pages: number;
  checked: number;
  /** Missing stylesheets and scripts — these produce an unstyled, dead site. */
  issues: AssetIssue[];
  /** Missing images — reported, but the site still renders and works. */
  warnings: AssetIssue[];
  /** Local asset refs that were found, deduplicated. */
  assets: string[];
  /** Pages that need the file:// notice but do not carry it. */
  unguarded: string[];
};

const EXTERNAL = /^(?:[a-z]+:)?\/\/|^data:|^mailto:|^tel:|^#/i;

type AssetRef = { ref: string; kind: AssetKind };

function refsFrom(html: string): AssetRef[] {
  const refs: AssetRef[] = [];

  for (const tag of html.match(/<link[^>]+rel=["'][^"']*stylesheet[^"']*["'][^>]*>/gi) ?? []) {
    const href = tag.match(/href=["']([^"']+)["']/i)?.[1];
    if (href) refs.push({ ref: href, kind: "style" });
  }
  for (const m of html.matchAll(/<script[^>]+src=["']([^"']+)["'][^>]*>/gi)) {
    if (m[1]) refs.push({ ref: m[1], kind: "script" });
  }
  for (const m of html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)) {
    if (m[1]) refs.push({ ref: m[1], kind: "image" });
  }

  return refs.filter((r) => r.ref && !EXTERNAL.test(r.ref));
}

/**
 * Fails when a page references CSS/JS that the build did not emit — the failure
 * mode that silently produces an unstyled site.
 */
export function verifyWebAssets(webDir: string): WebAssetReport {
  const issues: AssetIssue[] = [];
  const warnings: AssetIssue[] = [];
  const assets = new Set<string>();
  const unguarded: string[] = [];
  const pages = htmlFiles(webDir);
  let checked = 0;

  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    const pageRel = relative(webDir, file);
    const refs = refsFrom(html);
    if (refs.some((r) => r.ref.startsWith("/")) && !html.includes(SERVE_GUARD_MARKER)) {
      unguarded.push(pageRel);
    }
    for (const { ref, kind } of refs) {
      const clean = ref.split("?")[0]!.split("#")[0]!;
      if (!clean) continue;
      const abs = clean.startsWith("/")
        ? join(webDir, clean.replace(/^\/+/, ""))
        : resolve(dirname(file), clean);
      assets.add(posix.normalize(clean));
      checked += 1;

      let reason: AssetIssue["reason"] | null = null;
      if (!existsSync(abs)) reason = "missing";
      else if (statSync(abs).size === 0) reason = "empty";
      if (!reason) continue;

      const issue: AssetIssue = { page: pageRel, ref: clean, kind, reason };
      if (kind === "image") warnings.push(issue);
      else issues.push(issue);
    }
  }

  return {
    ok: issues.length === 0 && unguarded.length === 0,
    pages: pages.length,
    checked,
    issues,
    warnings,
    assets: [...assets].sort(),
    unguarded,
  };
}

export type SmokeResult = {
  ok: boolean;
  failures: { path: string; status?: number; reason: string }[];
};

/**
 * Requests the critical shell assets from a running server. Catches build trees
 * that look complete on disk but are not reachable through the served routes.
 */
export async function smokeTestServedSite(
  baseUrl: string,
  paths: string[] = ["/", ...REQUIRED_SHELL_ASSETS.map((a) => `/${a}`)],
): Promise<SmokeResult> {
  const failures: SmokeResult["failures"] = [];
  const base = baseUrl.replace(/\/+$/, "");

  for (const p of paths) {
    const url = `${base}${p.startsWith("/") ? p : `/${p}`}`;
    try {
      const res = await fetch(url);
      if (!res.ok) {
        failures.push({ path: p, status: res.status, reason: `HTTP ${res.status}` });
        continue;
      }
      const body = await res.text();
      if (body.trim().length === 0) {
        failures.push({ path: p, status: res.status, reason: "empty response" });
      }
    } catch (err) {
      failures.push({ path: p, reason: String((err as Error).message ?? err) });
    }
  }

  return { ok: failures.length === 0, failures };
}
