import {
  existsSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
} from "node:fs";
import { basename, join } from "node:path";
import { ShotListSchema, type Shot, type ShotList, type ShotStatus } from "./schema.js";

/** Parse a SHOT-LIST.md markdown table into shots. */
export function parseShotListMarkdown(markdown: string, bookId: string): ShotList {
  const shots: Shot[] = [];
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  for (const line of lines) {
    if (!line.trim().startsWith("|")) continue;
    if (/^\|\s*-+/.test(line)) continue;
    if (/File/i.test(line) && /Caption/i.test(line)) continue;
    const cols = line
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);
    if (cols.length < 3) continue;
    const file = cols[0].replace(/^`|`$/g, "").trim();
    if (!file || file.toLowerCase() === "file") continue;
    const path = cols[1] || "";
    const caption = cols[2] || "";
    const presentCol = (cols[3] || "").toLowerCase();
    let status: ShotStatus = "missing";
    if (presentCol.includes("yes") || presentCol === "present") status = "present";
    else if (presentCol.includes("placeholder")) status = "placeholder";
    shots.push({ file, path, caption, status });
  }
  return ShotListSchema.parse({ bookId, shots });
}

export function renderShotListMarkdown(list: ShotList): string {
  const rows = list.shots
    .map(
      (s) =>
        `| \`${s.file}\` | ${s.path} | ${s.caption} | ${s.status === "present" ? "yes" : s.status} |`,
    )
    .join("\n");
  return `# Screenshot shot list

| File | Studio / API path | Caption | Present |
|---|---|---|---|
${rows}
`;
}

export function placeholderMarkdown(shot: Shot): string {
  return `# Placeholder: \`${shot.file}\`

Capture: **${shot.path}**

Caption: ${shot.caption}
`;
}

export type ShotInventoryEntry = Shot & {
  bookId: string;
  shotListPath: string;
  absoluteFile?: string;
  placeholderPath?: string;
};

/** Scan content root for book folders (NN-slug/screenshots/SHOT-LIST.md and optional shots.json). */
export function scanShotLists(contentRoot: string): ShotInventoryEntry[] {
  const out: ShotInventoryEntry[] = [];
  if (!existsSync(contentRoot)) return out;
  for (const ent of readdirSync(contentRoot, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    if (!/^\d{2}-/.test(ent.name)) continue;
    const shotsDir = join(contentRoot, ent.name, "screenshots");
    const mdPath = join(shotsDir, "SHOT-LIST.md");
    const jsonPath = join(shotsDir, "shots.json");
    let list: ShotList | null = null;
    let shotListPath = mdPath;
    if (existsSync(jsonPath)) {
      list = ShotListSchema.parse(JSON.parse(readFileSync(jsonPath, "utf8")));
      shotListPath = jsonPath;
    } else if (existsSync(mdPath)) {
      list = parseShotListMarkdown(readFileSync(mdPath, "utf8"), ent.name);
    }
    if (!list) continue;

    for (const shot of list.shots) {
      const abs = join(shotsDir, shot.file);
      const stem = shot.file.replace(/\.png$/i, "");
      let resolvedPlaceholder: string | undefined;
      if (existsSync(shotsDir)) {
        for (const f of readdirSync(shotsDir)) {
          if (!f.endsWith(".PLACEHOLDER.md")) continue;
          if (
            f.includes(stem) ||
            f.includes(stem.replace(/^\d+-/, "")) ||
            f.includes(basename(shot.file, ".png"))
          ) {
            resolvedPlaceholder = join(shotsDir, f);
            break;
          }
        }
      }

      let status = shot.status;
      if (existsSync(abs)) status = "present";
      else if (resolvedPlaceholder && status === "missing") status = "placeholder";
      else if (!existsSync(abs) && status === "present") status = "missing";

      out.push({
        ...shot,
        status,
        bookId: list.bookId || ent.name,
        shotListPath,
        absoluteFile: existsSync(abs) ? abs : undefined,
        placeholderPath: resolvedPlaceholder,
      });
    }
  }
  return out;
}

export type ShotStatusReport = {
  total: number;
  present: number;
  placeholder: number;
  missing: number;
  byBook: Record<
    string,
    { present: number; placeholder: number; missing: number; total: number }
  >;
  entries: ShotInventoryEntry[];
};

export function statusReport(contentRoot: string): ShotStatusReport {
  const entries = scanShotLists(contentRoot);
  const byBook: ShotStatusReport["byBook"] = {};
  let present = 0;
  let placeholder = 0;
  let missing = 0;
  for (const e of entries) {
    byBook[e.bookId] ||= { present: 0, placeholder: 0, missing: 0, total: 0 };
    byBook[e.bookId].total++;
    byBook[e.bookId][e.status]++;
    if (e.status === "present") present++;
    else if (e.status === "placeholder") placeholder++;
    else missing++;
  }
  return { total: entries.length, present, placeholder, missing, byBook, entries };
}

export function writeMissingPlaceholders(contentRoot: string): string[] {
  const written: string[] = [];
  const entries = scanShotLists(contentRoot);
  for (const e of entries) {
    if (e.status === "present") continue;
    if (e.placeholderPath && existsSync(e.placeholderPath)) continue;
    const shotsDir = join(contentRoot, e.bookId, "screenshots");
    mkdirSync(shotsDir, { recursive: true });
    const stem = e.file.replace(/\.png$/i, "");
    const path = join(shotsDir, `placeholder-${stem}.PLACEHOLDER.md`);
    writeFileSync(path, placeholderMarkdown(e));
    written.push(path);
  }
  return written;
}

export function ensureShotList(
  contentRoot: string,
  bookId: string,
  shots: Shot[] = [],
): { mdPath: string; jsonPath: string } {
  const shotsDir = join(contentRoot, bookId, "screenshots");
  mkdirSync(shotsDir, { recursive: true });
  const list: ShotList = { bookId, shots };
  const mdPath = join(shotsDir, "SHOT-LIST.md");
  const jsonPath = join(shotsDir, "shots.json");
  writeFileSync(mdPath, renderShotListMarkdown(list));
  writeFileSync(jsonPath, JSON.stringify(list, null, 2) + "\n");
  return { mdPath, jsonPath };
}

/** Copy present PNGs into a bundle screenshots tree. */
export function collectScreenshotsForBundle(
  contentRoot: string,
  bundleScreenshotsDir: string,
): { copied: string[]; missing: string[] } {
  mkdirSync(bundleScreenshotsDir, { recursive: true });
  const copied: string[] = [];
  const missing: string[] = [];
  for (const e of scanShotLists(contentRoot)) {
    const destDir = join(bundleScreenshotsDir, e.bookId);
    mkdirSync(destDir, { recursive: true });
    if (e.absoluteFile) {
      const dest = join(destDir, e.file);
      copyFileSync(e.absoluteFile, dest);
      copied.push(`${e.bookId}/${e.file}`);
    } else {
      missing.push(`${e.bookId}/${e.file}`);
    }
  }
  return { copied, missing };
}
