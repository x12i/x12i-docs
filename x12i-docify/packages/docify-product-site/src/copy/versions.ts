/**
 * Version backups under content/<kind>/.versions/ for undo.
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";

function stamp(): string {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

export function versionsDirFor(filePath: string): string {
  return join(dirname(filePath), ".versions");
}

/**
 * Backup an existing content file before overwrite.
 * Skips when file does not exist.
 */
export function backupContentVersion(filePath: string): string | null {
  if (!existsSync(filePath)) return null;
  const dir = versionsDirFor(filePath);
  mkdirSync(dir, { recursive: true });
  const id = basename(filePath, ".md").replace(/\.derived$/, "");
  const dest = join(dir, `${id}.${stamp()}.md`);
  copyFileSync(filePath, dest);
  return dest;
}

/** List version backups for a content file id, newest first. */
export function listContentVersions(filePath: string): string[] {
  const dir = versionsDirFor(filePath);
  if (!existsSync(dir)) return [];
  const id = basename(filePath, ".md").replace(/\.derived$/, "");
  return readdirSync(dir)
    .filter((n) => n.startsWith(`${id}.`) && n.endsWith(".md"))
    .sort()
    .reverse()
    .map((n) => join(dir, n));
}

/** Restore the newest (or named) version backup over the live file. */
export function restoreContentVersion(
  filePath: string,
  versionPath?: string,
): string {
  const versions = listContentVersions(filePath);
  const src = versionPath ?? versions[0];
  if (!src || !existsSync(src)) {
    throw new Error(`No version backup found for ${filePath}`);
  }
  writeFileSync(filePath, readFileSync(src, "utf8"), "utf8");
  return src;
}
