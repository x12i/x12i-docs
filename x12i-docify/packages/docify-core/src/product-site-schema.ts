/**
 * Product mini-site content model (Zod).
 * Spec: packages/docify-mini-site/docs/CONTENT-MODEL.md
 * Copy lifecycle: packages/docify-mini-site/docs/FR-SPEC-ADDENDUM-01-COPY.md
 */
import { z } from "zod";

export const ContentStatusSchema = z.enum(["draft", "published"]);

/** FR-19 copy lifecycle states. */
export const CopyStatusSchema = z.enum([
  "placeholder",
  "derived",
  "gap",
  "approved",
]);
export type CopyStatus = z.infer<typeof CopyStatusSchema>;

export const CopySourceKindSchema = z.enum([
  "knowledge",
  "book",
  "readme",
  "cli",
  "package",
  "site-config",
  "owner",
]);
export type CopySourceKind = z.infer<typeof CopySourceKindSchema>;

export const CopySourceSchema = z.object({
  kind: CopySourceKindSchema,
  ref: z.string().min(1).optional(),
  lines: z.string().optional(),
});
export type CopySource = z.infer<typeof CopySourceSchema>;

export const CopyGapSchema = z.object({
  field: z.string().min(1),
  reason: z.string().min(1),
});
export type CopyGap = z.infer<typeof CopyGapSchema>;

/** Shared provenance / lifecycle fields (FR-20). */
export const CopyProvenanceFields = {
  copyStatus: CopyStatusSchema.optional(),
  source: z.array(CopySourceSchema).optional(),
  sourceHash: z.string().optional(),
  derivedAt: z.string().optional(),
  derivedBy: z.string().optional(),
  approvedBy: z.string().optional(),
  approvedAt: z.string().optional(),
  gaps: z.array(CopyGapSchema).optional(),
};

export const DEFAULT_BANNED_TOKENS = [
  "acme",
  "acme corp",
  "lorem ipsum",
  "todo",
  "tbd",
  "fixme",
  "xxx",
  "placeholder",
  "your product here",
  "product name here",
  "{{product}}",
  "<product>",
  "foo bar",
  "coming soon",
] as const;

export const ProductSiteLintAllowSchema = z.object({
  token: z.string().min(1),
  reason: z.string().min(1),
});

export const ProductSiteLintConfigSchema = z.object({
  bannedTokens: z.array(z.string()).optional(),
  allow: z.array(ProductSiteLintAllowSchema).optional(),
  competitors: z.array(z.string()).optional(),
});
export type ProductSiteLintConfig = z.infer<typeof ProductSiteLintConfigSchema>;

export const ProductNavLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  cta: z.boolean().optional(),
});

export const PublishConfigSchema = z.object({
  enabled: z.boolean(),
  provider: z.literal("cloudflare-pages"),
  projectName: z.string().min(1),
  baseDomain: z.string().min(1),
  subdomain: z.string().min(1),
  hostname: z.string().min(1),
});
export type PublishConfig = z.infer<typeof PublishConfigSchema>;

export const BrandTokensSchema = z.object({
  accent: z.string().min(1),
  accentDim: z.string().min(1),
  bg: z.string().min(1),
  surface: z.string().min(1),
  surface2: z.string().min(1),
  border: z.string().min(1),
  text: z.string().min(1),
  muted: z.string().min(1),
  danger: z.string().min(1),
  warning: z.string().min(1),
  fontSans: z.string().min(1),
  fontMono: z.string().min(1),
});
export type BrandTokens = z.infer<typeof BrandTokensSchema>;

export const ProductSiteConfigSchema = z.object({
  version: z.literal(1),
  product: z.string().min(1),
  productName: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  logoText: z.string().min(1),
  knowledgePackage: z.string().optional(),
  docsUrl: z.string().optional(),
  primaryCta: ProductNavLinkSchema,
  secondaryCta: ProductNavLinkSchema.optional(),
  nav: z.array(ProductNavLinkSchema).default([]),
  footerLinks: z.array(ProductNavLinkSchema).default([]),
  brand: BrandTokensSchema,
  publish: PublishConfigSchema,
  seo: z.object({
    titleTemplate: z.string().min(1),
    defaultTitle: z.string().min(1),
    ogImage: z.string().optional(),
  }),
  lint: ProductSiteLintConfigSchema.optional(),
});
export type ProductSiteConfig = z.infer<typeof ProductSiteConfigSchema>;

const ContentBaseFields = {
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1).max(200),
  order: z.number().optional(),
  status: ContentStatusSchema.default("published"),
  tags: z.array(z.string()).default([]),
  updated: z.string().optional(),
  body: z.string().optional(),
  ...CopyProvenanceFields,
};

export const ProductFeatureSchema = z.object({
  ...ContentBaseFields,
  eyebrow: z.string().optional(),
  href: z.string().optional(),
  icon: z.string().optional(),
  audience: z.array(z.enum(["humans", "agents"])).default([]),
  valueProps: z.array(z.string()).default([]),
  proof: z
    .array(z.object({ label: z.string(), text: z.string() }))
    .default([]),
  page: z.string().optional(),
});
export type ProductFeature = z.infer<typeof ProductFeatureSchema>;

export const ProductStorySchema = z.object({
  ...ContentBaseFields,
  kind: z
    .enum(["positioning", "journey", "customer", "agent"])
    .optional(),
  eyebrow: z.string().optional(),
  highlights: z
    .array(z.object({ title: z.string(), body: z.string() }))
    .default([]),
  cta: ProductNavLinkSchema.optional(),
});
export type ProductStory = z.infer<typeof ProductStorySchema>;

export const ProductValueSchema = z.object({
  ...ContentBaseFields,
  kind: z
    .enum(["pillar", "guarantee", "non-claim", "principle"])
    .optional(),
  polarity: z.enum(["positive", "negative"]).optional(),
  group: z.string().optional(),
});
export type ProductValue = z.infer<typeof ProductValueSchema>;

export const ProductFaqGroupSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  order: z.number().optional(),
  status: ContentStatusSchema.default("published"),
  items: z
    .array(z.object({ q: z.string().min(1), a: z.string().min(1) }))
    .min(1),
  ...CopyProvenanceFields,
});
export type ProductFaqGroup = z.infer<typeof ProductFaqGroupSchema>;

export const ProductGuideSchema = z.object({
  ...ContentBaseFields,
  number: z.string().optional(),
  chapters: z.array(z.string()).default([]),
  actions: z
    .array(
      z.object({
        label: z.string(),
        href: z.string(),
        style: z.enum(["primary", "secondary"]).optional(),
      }),
    )
    .default([]),
  meta: z.string().optional(),
});
export type ProductGuide = z.infer<typeof ProductGuideSchema>;

export const ProductCommandSchema = z.object({
  ...ContentBaseFields,
  group: z.string().optional(),
  command: z.string().min(1),
  flags: z
    .array(z.object({ flag: z.string(), desc: z.string() }))
    .default([]),
  example: z.string().optional(),
});
export type ProductCommand = z.infer<typeof ProductCommandSchema>;

export const TerminalLineSchema = z.object({
  text: z.string(),
  style: z.enum(["dim", "cmd", "ok", "err", "warn", "plain"]).optional(),
});

export const TerminalBlockSchema = z.object({
  title: z.string().optional(),
  lines: z.array(TerminalLineSchema),
});

export const ProductPageKindSchema = z.enum([
  "home",
  "why",
  "feature",
  "install",
  "faq",
  "guides",
  "audience",
  "catalog",
  "custom",
]);
export type PageKind = z.infer<typeof ProductPageKindSchema>;
export const PageKindSchema = ProductPageKindSchema;

/** Loose section object — validated structurally; unknown types fail at validateProductSite. */
export const ProductSiteSectionSchema = z
  .object({
    type: z.string().min(1),
  })
  .passthrough();
export type ProductSiteSection = z.infer<typeof ProductSiteSectionSchema> & {
  type: string;
  [key: string]: unknown;
};

export const KNOWN_SECTION_TYPES = [
  "hero",
  "page-header",
  "section-intro",
  "proof-grid",
  "terminal",
  "install-command",
  "edge-grid",
  "feature-strip",
  "stages",
  "arch-diagram",
  "cta-banner",
  "bullet-grid",
  "before-after",
  "check-list",
  "jump-nav",
  "pillar-grid",
  "two-col",
  "command-table",
  "command-cards",
  "method-cards",
  "faq-groups",
  "guide-cards",
  "rec-cards",
  "story-cards",
  "contract-split",
  "guarantee-grid",
  "compare-rows",
  "area-grid",
  "ownership-groups",
  "route-flow",
  "markdown",
  "feature-body",
  "story-body",
  "plantuml",
] as const;

export const ProductSitePageSchema = z.object({
  id: z.string().min(1),
  kind: ProductPageKindSchema,
  route: z.string().min(1),
  title: z.string().min(1),
  navLabel: z.string().optional(),
  seoTitle: z.string().optional(),
  status: ContentStatusSchema.default("published"),
  order: z.number().optional(),
  sections: z.array(ProductSiteSectionSchema).default([]),
  body: z.string().optional(),
  ...CopyProvenanceFields,
});
export type ProductSitePage = z.infer<typeof ProductSitePageSchema>;

export const ProductSiteModelSchema = z.object({
  config: ProductSiteConfigSchema,
  pages: z.array(ProductSitePageSchema).default([]),
  features: z.array(ProductFeatureSchema).default([]),
  stories: z.array(ProductStorySchema).default([]),
  values: z.array(ProductValueSchema).default([]),
  faq: z.array(ProductFaqGroupSchema).default([]),
  guides: z.array(ProductGuideSchema).default([]),
  commands: z.array(ProductCommandSchema).default([]),
});
export type ProductSiteModel = z.infer<typeof ProductSiteModelSchema>;

/** Copy lint issue (FR-23). */
export type CopyLintSeverity = "error" | "warning";

export type CopyLintIssue = {
  ruleId: string;
  severity: CopyLintSeverity;
  message: string;
  file?: string;
  field?: string;
  id?: string;
  kind?: string;
};
