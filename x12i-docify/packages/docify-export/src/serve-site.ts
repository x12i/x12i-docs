import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { REQUIRED_SHELL_ASSETS, smokeTestServedSite } from "./harden-web.js";

export type WaitForServerResult =
  | { ok: true }
  | { ok: false; reason: string };

/**
 * Poll until a URL answers 2xx. Agents and CLIs should use this instead of
 * sleeping a fixed delay before opening a browser.
 */
export async function waitForServer(
  target: string,
  opts: { attempts?: number; intervalMs?: number } = {},
): Promise<WaitForServerResult> {
  const attempts = opts.attempts ?? 60;
  const intervalMs = opts.intervalMs ?? 150;
  let lastError = "no response";

  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(target, { method: "GET" });
      if (res.ok) return { ok: true };
      lastError = `HTTP ${res.status}`;
    } catch (err) {
      const e = err as Error & { cause?: Error };
      lastError = e.cause?.message || e.message || String(err);
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }

  return { ok: false, reason: lastError };
}

/** Open a URL in the user's default browser (macOS / Windows / Linux). */
export function openInBrowser(url: string): void {
  const openCmd =
    process.platform === "darwin"
      ? "open"
      : process.platform === "win32"
        ? "start"
        : "xdg-open";
  spawn(openCmd, [url], {
    stdio: "ignore",
    shell: process.platform === "win32",
    detached: true,
  }).unref();
}

function resolveDocifyWebBin(): string {
  const require = createRequire(import.meta.url);
  try {
    const pkgJson = require.resolve("@x12i/docify-web/package.json");
    const candidate = join(dirname(pkgJson), "bin", "docify-web.js");
    if (existsSync(candidate)) return candidate;
  } catch {
    // fall through to monorepo sibling
  }
  const here = dirname(fileURLToPath(import.meta.url));
  const sibling = join(here, "..", "..", "docify-web", "bin", "docify-web.js");
  if (existsSync(sibling)) return sibling;
  throw new Error(
    "Cannot find @x12i/docify-web bin. Install @x12i/docify-web or run from the monorepo.",
  );
}

export type DocifyServerHandle = {
  url: string;
  port: number;
  webDir: string;
  child: ChildProcess;
  close(): void;
};

export type StartDocifyServerOptions = {
  webDir: string;
  port?: number | string;
  host?: string;
  /** Path to docify-web bin; defaults to resolved package. */
  serveBin?: string;
};

/**
 * Start the Docify static server and wait until it answers. Does not open a
 * browser and does not smoke-test assets — use {@link runDocifyDocs} for that.
 */
export async function startDocifyServer(
  opts: StartDocifyServerOptions,
): Promise<DocifyServerHandle> {
  const webDir = opts.webDir;
  if (!existsSync(webDir)) {
    throw new Error(`Web tree missing: ${webDir}. Run the docs build first.`);
  }
  const port = Number(opts.port ?? process.env.PORT ?? 4173);
  const host = opts.host ?? "127.0.0.1";
  const serveBin = opts.serveBin ?? resolveDocifyWebBin();
  const url = `http://${host}:${port}/`;

  const child = spawn(process.execPath, [serveBin, "serve", webDir, "--port", String(port)], {
    stdio: "inherit",
  });

  const ready = await waitForServer(url);
  if (!ready.ok) {
    child.kill();
    throw new Error(`Server did not become ready at ${url} — ${ready.reason}`);
  }

  return {
    url,
    port,
    webDir,
    child,
    close() {
      child.kill();
    },
  };
}

export type RunDocifyDocsOptions = {
  webDir: string;
  port?: number | string;
  host?: string;
  open?: boolean;
  smoke?: boolean;
  /** Extra smoke paths beyond the required shell assets. */
  smokePaths?: string[];
  serveBin?: string;
  log?: (message: string) => void;
  /** Product label printed to the console. */
  label?: string;
  /** Extra lines printed after the URL (hub routes, hints). */
  hints?: string[];
};

export type RunDocifyDocsResult = {
  url: string;
  handle: DocifyServerHandle;
};

/**
 * One-command local docs viewer: start server → wait → smoke shell assets →
 * optionally open the browser. This is what product `npm run docs` should call.
 */
export async function runDocifyDocs(
  opts: RunDocifyDocsOptions,
): Promise<RunDocifyDocsResult> {
  const log = opts.log ?? console.log;
  const handle = await startDocifyServer(opts);
  const { url } = handle;

  if (opts.smoke !== false) {
    const paths = [
      "/",
      ...REQUIRED_SHELL_ASSETS.map((a) => `/${a}`),
      ...(opts.smokePaths ?? []),
    ];
    const smoke = await smokeTestServedSite(url, paths);
    if (!smoke.ok) {
      handle.close();
      const detail = smoke.failures
        .map((f) => `  - ${f.path} → ${f.reason}`)
        .join("\n");
      throw new Error(
        `Site is serving, but shell assets are missing:\n${detail}\n\nRebuild with: npm run docs -- --rebuild`,
      );
    }
  }

  log("");
  log(opts.label ?? "Docify docs");
  log(`  ${url}`);
  for (const hint of opts.hints ?? [
    "  Docs hub  → /docs",
    "  Use cases → /use-cases",
    "  Catalog   → /catalog",
    "  Agents    → /agents",
  ]) {
    log(hint);
  }
  log("");
  log(
    `Assets verified: ${REQUIRED_SHELL_ASSETS.map((a) => `/${a}`).join(", ")}`,
  );
  log("Open pages through this URL — file:// cannot load the stylesheets.");
  log("");

  if (opts.open !== false) {
    openInBrowser(url);
  }

  return { url, handle };
}
