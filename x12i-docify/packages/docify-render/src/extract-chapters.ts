import { slugify, type ChapterEntry } from "@x12i/docify-core";

export type ExtractedChapter = ChapterEntry & {
  markdown: string;
};

/** Split BOOK.md into H2 chapters (and leading preamble as first optional block). */
export function extractChapters(markdown: string): ExtractedChapter[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const chapters: ExtractedChapter[] = [];
  let currentTitle: string | null = null;
  let currentLines: string[] = [];
  let order = 0;

  const flush = () => {
    if (currentTitle == null) {
      const preamble = currentLines.join("\n").trim();
      if (preamble) {
        chapters.push({
          slug: "preamble",
          title: "Introduction",
          level: 2,
          order: order++,
          markdown: preamble,
        });
      }
      return;
    }
    chapters.push({
      slug: slugify(currentTitle),
      title: currentTitle,
      level: 2,
      order: order++,
      markdown: currentLines.join("\n").trimEnd(),
    });
  };

  for (const line of lines) {
    const m = /^##\s+(.+?)\s*$/.exec(line);
    if (m) {
      flush();
      currentTitle = m[1].trim();
      currentLines = [];
      continue;
    }
    currentLines.push(line);
  }
  flush();
  return chapters;
}

export function chapterIndex(markdown: string): ChapterEntry[] {
  return extractChapters(markdown).map(({ slug, title, level, order }) => ({
    slug,
    title,
    level,
    order,
  }));
}

export function spliceChapters(
  markdown: string,
  slugs: string[],
): { found: ExtractedChapter[]; missing: string[] } {
  const all = extractChapters(markdown);
  const bySlug = new Map(all.map((c) => [c.slug, c]));
  const found: ExtractedChapter[] = [];
  const missing: string[] = [];
  for (const slug of slugs) {
    const hit = bySlug.get(slug);
    if (hit) found.push(hit);
    else missing.push(slug);
  }
  return { found, missing };
}
