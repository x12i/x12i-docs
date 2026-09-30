import { stringify as yamlStringify } from "yaml";

/** Write Markdown with YAML front matter (deterministic key order not required; stable stringify). */
export function serializeFrontMatterFile(
  data: Record<string, unknown>,
  body = "",
): string {
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    cleaned[k] = v;
  }
  const yaml = yamlStringify(cleaned, {
    lineWidth: 0,
    defaultKeyType: "PLAIN",
    defaultStringType: "PLAIN",
  }).trimEnd();
  const bodyText = body.replace(/^\n+/, "").replace(/\n+$/, "");
  return `---\n${yaml}\n---\n${bodyText ? `\n${bodyText}\n` : ""}`;
}
