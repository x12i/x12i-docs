import type { PublishConfig } from "../schemas/types.js";

export type HostnameIssue = { code: string; message: string };

/**
 * Product-site hostnames must be `{subdomain}.{baseDomain}` and must NOT use the docs prefix.
 * Example OK:  memorix.x12i.com
 * Example BAD: docs.memorix.x12i.com
 */
export function validateHostname(publish: PublishConfig): HostnameIssue[] {
  const issues: HostnameIssue[] = [];
  if (!publish.enabled) return issues;

  const expected = `${publish.subdomain}.${publish.baseDomain}`;
  if (publish.hostname !== expected) {
    issues.push({
      code: "hostname_mismatch",
      message: `publish.hostname "${publish.hostname}" must equal "${expected}"`,
    });
  }
  if (/^docs\./i.test(publish.hostname)) {
    issues.push({
      code: "docs_prefix_forbidden",
      message: `product-site hostname must not start with "docs." (got "${publish.hostname}"). Use docs surface for documentation.`,
    });
  }
  if (!publish.projectName?.trim()) {
    issues.push({ code: "project_required", message: "publish.projectName is required when enabled" });
  }
  if (publish.provider !== "cloudflare-pages") {
    issues.push({
      code: "provider",
      message: `unsupported provider "${publish.provider}" (v1: cloudflare-pages)`,
    });
  }
  return issues;
}
