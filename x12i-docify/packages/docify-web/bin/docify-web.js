#!/usr/bin/env node
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = resolve(__dirname, "../public");

const args = process.argv.slice(2);
const cmd = args[0] || "help";

function usage() {
  console.log(`Usage:
  docify-web serve <bundleDir> [--port 4173]

Serve a built docify content bundle with the shared web app shell.
`);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

if (cmd === "help" || cmd === "--help") {
  usage();
  process.exit(0);
}

if (cmd !== "serve") {
  console.error(`Unknown command: ${cmd}`);
  usage();
  process.exit(1);
}

const bundleDir = resolve(args[1] || ".");
const portIdx = args.indexOf("--port");
const port = portIdx >= 0 ? Number(args[portIdx + 1]) : 4173;

if (!existsSync(join(bundleDir, "catalog.json"))) {
  console.error(`No catalog.json in bundle: ${bundleDir}`);
  process.exit(1);
}

function loadPagesManifest() {
  const p = join(bundleDir, "pages.json");
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}

function resolvePath(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const pages = loadPagesManifest();

  if (pages && Array.isArray(pages.pages)) {
    const hit = pages.pages.find(
      (p) =>
        p.route === clean ||
        p.route + "/" === clean ||
        (clean === "/index.html" && p.route === "/"),
    );
    if (hit) {
      const fromBundle = join(bundleDir, hit.file);
      if (existsSync(fromBundle)) return fromBundle;
    }
    // /books/<id>/ → /books/<id>
    const bookMatch = clean.match(/^\/books\/([^/]+)\/?$/);
    if (bookMatch) {
      const route = `/books/${bookMatch[1]}`;
      const b = pages.pages.find((p) => p.route === route);
      if (b) {
        const fromBundle = join(bundleDir, b.file);
        if (existsSync(fromBundle)) return fromBundle;
      }
    }
  }

  if (clean === "/" || clean === "/index.html") {
    const idx = join(bundleDir, "index.html");
    if (existsSync(idx)) return idx;
    return join(publicDir, "index.html");
  }

  const rel = clean.replace(/^\/+/, "").replace(/\/+$/, "");

  // Extensionless routes resolve the same way static hosts do, so local URLs
  // match production: /search → search.html, /concepts/x → concepts/x.html.
  const candidates = [rel, `${rel}.html`, join(rel, "index.html")].filter(Boolean);
  for (const dir of [bundleDir, publicDir]) {
    for (const candidate of candidates) {
      const abs = join(dir, candidate);
      if (existsSync(abs) && statSync(abs).isFile()) return abs;
    }
  }

  return null;
}

createServer((req, res) => {
  try {
    const file = resolvePath(req.url || "/");
    if (!file) {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("Not found");
      return;
    }
    const body = readFileSync(file);
    const type = MIME[extname(file)] || "application/octet-stream";
    res.writeHead(200, { "content-type": type });
    res.end(body);
  } catch (err) {
    res.writeHead(500, { "content-type": "text/plain" });
    res.end(String(err));
  }
}).listen(port, () => {
  console.log(`docify-web serving ${bundleDir}`);
  console.log(`  http://localhost:${port}/`);
});
