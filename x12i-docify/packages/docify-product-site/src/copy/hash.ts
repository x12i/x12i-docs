import { createHash } from "node:crypto";

/** Stable sha256 of concatenated source excerpts (FR-20). */
export function computeSourceHash(excerpts: string[]): string {
  const normalized = excerpts
    .map((e) => e.replace(/\r\n/g, "\n").trim())
    .filter(Boolean)
    .join("\n---\n");
  const digest = createHash("sha256").update(normalized, "utf8").digest("hex");
  return `sha256:${digest}`;
}
