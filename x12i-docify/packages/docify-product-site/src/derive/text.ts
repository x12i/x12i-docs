/**
 * Text helpers for derivation — compress/reframe only; never invent facts.
 */

const SUPERLATIVES =
  /\b(best|fastest|#1|number one|world[- ]class|unmatched|unparalleled|revolutionary|groundbreaking)\b/gi;

/** Strip superlatives unless we are quoting (simple heuristic). */
export function stripSuperlatives(text: string): string {
  return text.replace(SUPERLATIVES, "").replace(/\s{2,}/g, " ").trim();
}

/** Truncate to max chars on a word boundary. */
export function clip(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return `${(sp > 40 ? cut.slice(0, sp) : cut).trimEnd()}…`;
}

/** Sentence-case a title (first char upper, rest mostly as-is). */
export function sentenceCaseTitle(text: string, max = 60): string {
  const t = clip(text.replace(/\s+/g, " ").trim(), max);
  if (!t) return t;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** First sentence from text. */
export function firstSentence(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  const m = t.match(/^(.+?[.!?])(\s|$)/);
  return (m ? m[1] : t).trim();
}

/** Compress to 1–3 short paragraphs from source text only. */
export function compressBody(source: string, maxParas = 3): string {
  const paras = source
    .split(/\n\s*\n/)
    .map((p) =>
      stripSuperlatives(
        p
          .replace(/^#+\s+/gm, "")
          .replace(/\s+/g, " ")
          .trim(),
      ),
    )
    .filter((p) => p.length > 30)
    .slice(0, maxParas)
    .map((p) => clip(p, 480));
  return paras.join("\n\n");
}

/** Count words. */
export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Slug id from title. */
export function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

/** Reject invented metrics: if text introduces a number not in source, drop it. */
export function onlySourceNumbers(candidate: string, sources: string[]): string {
  const sourceNums = new Set(
    sources.join("\n").match(/\d+(?:\.\d+)?%?/g) ?? [],
  );
  return candidate.replace(/\d+(?:\.\d+)?%?/g, (n) =>
    sourceNums.has(n) ? n : "",
  ).replace(/\s{2,}/g, " ").trim();
}
