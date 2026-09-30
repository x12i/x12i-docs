import type { ValidationIssue, ValidateLibraryResult } from "./validate.js";
import {
  KNOWN_SECTION_TYPES,
  type ProductSiteModel,
  type ProductSiteSection,
} from "./product-site-schema.js";

function err(
  code: string,
  message: string,
  path?: string,
): ValidationIssue {
  return { level: "error", code, message, path };
}

function collectSectionTypes(
  sections: ProductSiteSection[],
  issues: ValidationIssue[],
  pageId: string,
) {
  for (const s of sections) {
    const type = String(s.type || "");
    if (!KNOWN_SECTION_TYPES.includes(type as (typeof KNOWN_SECTION_TYPES)[number])) {
      issues.push(
        err(
          "unknown-section-type",
          `Page "${pageId}" has unknown section type "${type}"`,
          `page:${pageId}`,
        ),
      );
    }
    if (type === "two-col") {
      const left = (s.left as ProductSiteSection[]) || [];
      const right = (s.right as ProductSiteSection[]) || [];
      collectSectionTypes(left, issues, pageId);
      collectSectionTypes(right, issues, pageId);
    }
    if (type === "feature-strip") {
      const refs = (s.featureRefs as string[]) || [];
      for (const id of refs) {
        if (!id) {
          issues.push(
            err("empty-feature-ref", `Page "${pageId}" has empty featureRef`),
          );
        }
      }
    }
  }
}

export type HostnameIssue = { code: string; message: string };

export function validateProductHostname(publish: {
  enabled: boolean;
  hostname: string;
  subdomain: string;
  baseDomain: string;
  projectName?: string;
  provider?: string;
}): HostnameIssue[] {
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
      message: `product-site hostname must not start with "docs." (got "${publish.hostname}")`,
    });
  }
  if (!publish.projectName?.trim()) {
    issues.push({
      code: "project_required",
      message: "publish.projectName is required when enabled",
    });
  }
  if (publish.provider && publish.provider !== "cloudflare-pages") {
    issues.push({
      code: "provider",
      message: `unsupported provider "${publish.provider}"`,
    });
  }
  return issues;
}

/**
 * Validate a loaded product-site model (CONTENT-MODEL rules).
 */
export function validateProductSite(
  model: ProductSiteModel,
): ValidateLibraryResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  const unique = (items: { id: string }[], kind: string) => {
    const seen = new Set<string>();
    for (const item of items) {
      if (seen.has(item.id)) {
        errors.push(err("duplicate-id", `Duplicate ${kind} id "${item.id}"`));
      }
      seen.add(item.id);
    }
  };

  unique(model.pages, "page");
  unique(model.features, "feature");
  unique(model.stories, "story");
  unique(model.values, "value");
  unique(model.faq, "faq");
  unique(model.guides, "guide");
  unique(model.commands, "command");

  const routes = new Set<string>();
  let hasHome = false;
  for (const p of model.pages) {
    if (routes.has(p.route)) {
      errors.push(
        err("duplicate-route", `Duplicate page route "${p.route}"`, `page:${p.id}`),
      );
    }
    routes.add(p.route);
    if (p.route === "/" && p.kind === "home") hasHome = true;
    collectSectionTypes(p.sections as ProductSiteSection[], errors, p.id);

    for (const s of p.sections) {
      const type = String(s.type);
      if (type === "feature-strip") {
        for (const id of (s.featureRefs as string[]) || []) {
          if (!model.features.some((f) => f.id === id)) {
            errors.push(
              err(
                "missing-feature-ref",
                `Page "${p.id}" featureRef "${id}" not found`,
                `page:${p.id}`,
              ),
            );
          }
        }
      }
      if (type === "edge-grid" && s.storyRef) {
        const id = String(s.storyRef);
        if (!model.stories.some((x) => x.id === id)) {
          errors.push(
            err(
              "missing-story-ref",
              `Page "${p.id}" storyRef "${id}" not found`,
              `page:${p.id}`,
            ),
          );
        }
      }
      if (type === "story-cards") {
        for (const id of (s.storyRefs as string[]) || []) {
          if (!model.stories.some((x) => x.id === id)) {
            errors.push(
              err(
                "missing-story-ref",
                `Page "${p.id}" storyRef "${id}" not found`,
                `page:${p.id}`,
              ),
            );
          }
        }
      }
      if (
        type === "pillar-grid" ||
        type === "guarantee-grid" ||
        type === "proof-grid" ||
        type === "bullet-grid" ||
        type === "check-list"
      ) {
        for (const id of (s.valueRefs as string[]) || []) {
          if (!model.values.some((x) => x.id === id)) {
            errors.push(
              err(
                "missing-value-ref",
                `Page "${p.id}" valueRef "${id}" not found`,
                `page:${p.id}`,
              ),
            );
          }
        }
      }
      if (type === "plantuml") {
        const code = String(s.code || "");
        const alt = String(s.textAlternative || "");
        const how = String(s.howToRead || "");
        if (!code.trim() && !s.codeRef) {
          errors.push(
            err(
              "plantuml-code",
              `Page "${p.id}" plantuml section needs code or codeRef`,
              `page:${p.id}`,
            ),
          );
        }
        if (alt.trim().length < 10) {
          errors.push(
            err(
              "plantuml-text-alternative",
              `Page "${p.id}" plantuml section requires textAlternative (≥10 chars)`,
              `page:${p.id}`,
            ),
          );
        }
        if (!how.trim()) {
          errors.push(
            err(
              "plantuml-how-to-read",
              `Page "${p.id}" plantuml section requires howToRead`,
              `page:${p.id}`,
            ),
          );
        }
      }
    }
  }

  if (!hasHome) {
    errors.push(
      err("missing-home", 'At least one page with route "/" and kind "home" is required'),
    );
  }

  for (const link of model.config.nav) {
    if (link.href.startsWith("http") || link.href.startsWith("#")) continue;
    if (!routes.has(link.href)) {
      warnings.push({
        level: "warning",
        code: "nav-href",
        message: `Nav href "${link.href}" does not match a page route`,
      });
    }
  }

  for (const h of validateProductHostname(model.config.publish)) {
    errors.push(err(h.code, h.message, "publish"));
  }

  return { ok: errors.length === 0, errors, warnings };
}

export function assertValidProductSite(model: ProductSiteModel): void {
  const r = validateProductSite(model);
  if (!r.ok) {
    const msg = r.errors.map((e) => `${e.code}: ${e.message}`).join("\n");
    throw new Error(`product-site validation failed:\n${msg}`);
  }
}
