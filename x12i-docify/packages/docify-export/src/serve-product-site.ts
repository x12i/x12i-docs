/**
 * Minimal static server for product-site dist (extensionless routes via product-pages.json).
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { waitForServer, openInBrowser } from "./serve-site.js";
import { smokeTestServedSite } from "./harden-web.js";
import { REQUIRED_PRODUCT_SITE_ASSETS } from "./build-product-site.js";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};

export type ServeProductSiteOptions = {
  distDir: string;
  port?: number;
  host?: string;
  open?: boolean;
  smoke?: boolean;
};

export async function serveProductSite(opts: ServeProductSiteOptions): Promise<{
  url: string;
  close: () => void;
}> {
  const distDir = opts.distDir;
  if (!existsSync(join(distDir, "product-site.json"))) {
    throw new Error(`No product-site.json in ${distDir} — run build product-site first`);
  }
  const port = opts.port ?? 4175;
  const host = opts.host ?? "127.0.0.1";

  function loadPages(): Array<{ route: string; file: string }> {
    const p = join(distDir, "product-pages.json");
    if (!existsSync(p)) return [];
    try {
      return JSON.parse(readFileSync(p, "utf8")).pages || [];
    } catch {
      return [];
    }
  }

  function resolvePath(urlPath: string): string | null {
    const clean = decodeURIComponent(urlPath.split("?")[0]);
    const pages = loadPages();
    const hit = pages.find(
      (p) => p.route === clean || p.route + "/" === clean,
    );
    if (hit) {
      const f = join(distDir, hit.file);
      if (existsSync(f)) return f;
    }
    if (clean === "/" || clean === "/index.html") {
      const idx = join(distDir, "index.html");
      return existsSync(idx) ? idx : null;
    }
    const rel = clean.replace(/^\/+/, "").replace(/\/+$/, "");
    for (const candidate of [rel, `${rel}.html`, join(rel, "index.html")]) {
      const abs = join(distDir, candidate);
      if (existsSync(abs) && statSync(abs).isFile()) return abs;
    }
    return null;
  }

  const server = createServer((req, res) => {
    const file = resolvePath(req.url || "/");
    if (!file) {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("Not found");
      return;
    }
    const ext = extname(file);
    res.writeHead(200, {
      "content-type": MIME[ext] || "application/octet-stream",
    });
    res.end(readFileSync(file));
  });

  await new Promise<void>((resolve, reject) => {
    server.listen(port, host, () => resolve());
    server.on("error", reject);
  });

  const url = `http://${host}:${port}/`;
  const ready = await waitForServer(url);
  if (!ready.ok) {
    server.close();
    throw new Error(`Product site server not ready: ${ready.reason}`);
  }

  if (opts.smoke !== false) {
    const paths = ["/", ...REQUIRED_PRODUCT_SITE_ASSETS.map((a) => `/${a}`)];
    const smoke = await smokeTestServedSite(url, paths);
    if (!smoke.ok) {
      server.close();
      throw new Error(
        `Product-site smoke failed:\n` +
          smoke.failures.map((f) => `  - ${f.path} → ${f.reason}`).join("\n"),
      );
    }
  }

  if (opts.open !== false) openInBrowser(url);

  return {
    url,
    close: () => server.close(),
  };
}
