import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export type AssembleWebTreeOptions = {
  /** Built content bundle (agent tree, HTML pages, assets). */
  bundleDir: string;
  /** Destination static web tree (served / deployed). */
  webOut: string;
  /** Optional @x12i/docify-web/public overlay for runtime shells. */
  publicDir?: string;
  /**
   * HTML basenames from publicDir that may overwrite generated pages
   * (reader + agents shells). Everything else loses to the bundle.
   */
  keepPublicHtml?: string[];
};

/**
 * Copy the content bundle into a deployable web tree and overlay shared
 * runtime assets from docify-web/public without clobbering generated pages.
 */
export function assembleWebTree(opts: AssembleWebTreeOptions): {
  copied: string[];
} {
  const keep = new Set(opts.keepPublicHtml ?? ["read.html", "agents.html"]);
  mkdirSync(opts.webOut, { recursive: true });
  cpSync(opts.bundleDir, opts.webOut, { recursive: true });

  const copied: string[] = [];
  if (opts.publicDir && existsSync(opts.publicDir)) {
    for (const name of readdirSync(opts.publicDir)) {
      if (name.endsWith(".html") && !keep.has(name)) continue;
      const abs = join(opts.publicDir, name);
      const dest = join(opts.webOut, name);
      if (statSync(abs).isDirectory()) {
        cpSync(abs, dest, { recursive: true });
      } else {
        cpSync(abs, dest);
      }
      copied.push(name);
    }
  }

  return { copied };
}
