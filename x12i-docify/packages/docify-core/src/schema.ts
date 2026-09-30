import { z } from "zod";

export const AudienceSchema = z.enum(["developers", "builders"]);
export type Audience = z.infer<typeof AudienceSchema>;

export const RoleSchema = z.object({
  id: AudienceSchema,
  label: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
});

export const FamilySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  color: z.string().min(1),
});

export const BookSchema = z.object({
  id: z.string().min(1),
  familyId: z.string().min(1),
  audiences: z.array(AudienceSchema).min(1),
  status: z.enum(["available", "coming-soon"]).default("available"),
  kicker: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  blurb: z.string().min(1),
  tags: z.array(z.string()).default([]),
  color: z.string().min(1),
  dir: z.string().min(1),
  buildersPrimary: z.boolean().optional(),
});

export const CatalogSchema = z.object({
  roles: z.array(RoleSchema).min(1),
  families: z.array(FamilySchema).min(1),
  books: z.array(BookSchema).min(1),
});
export type Catalog = z.infer<typeof CatalogSchema>;
export type Book = z.infer<typeof BookSchema>;

export const PathStepSchema = z.object({
  bookId: z.string().min(1),
  audience: AudienceSchema,
  chapters: z.array(z.string().min(1)).min(1),
  why: z.string().optional(),
  expectedResult: z.string().optional(),
  optional: z.boolean().optional(),
  scope: z.enum(["overview", "deep-dive"]).optional(),
});

export const UseCaseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  goal: z.string().min(1),
  audiences: z.array(AudienceSchema).min(1),
  tags: z.array(z.string()).default([]),
  path: z.array(PathStepSchema).min(1),
  alsoSee: z.array(z.string()).default([]),
  problem: z.string().optional(),
  whyThisPath: z.string().optional(),
  prerequisites: z.array(z.string().min(1)).default([]),
  expectedOutcome: z.string().optional(),
  successCriteria: z.array(z.string().min(1)).default([]),
  nextUseCases: z.array(z.string().min(1)).default([]),
  scenarioIds: z.array(z.string().min(1)).default([]),
  guideIds: z.array(z.string().min(1)).default([]),
  troubleshooting: z.array(z.string().min(1)).default([]),
});

export const UseCasesFileSchema = z.object({
  useCases: z.array(UseCaseSchema).min(1),
});
export type UseCase = z.infer<typeof UseCaseSchema>;
export type UseCasesFile = z.infer<typeof UseCasesFileSchema>;

export const NavLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

export const SiteConfigSchema = z.object({
  product: z.string().min(1),
  brand: z.string().min(1),
  brandAccent: z.string().min(1),
  siteUrl: z.string().url().or(z.string().min(1)),
  knowledgePackage: z.string().min(1),
  footer: z.string().optional(),
  /** Primary accent (CSS color). */
  accent: z.string().optional(),
  /** Secondary / builders accent (CSS color). */
  accentAlt: z.string().optional(),
  /** Optional link back to the product marketing surface. */
  productUrl: z.string().optional(),
  /** Site-wide nav links (docs chrome). */
  nav: z.array(NavLinkSchema).optional(),
  /** Site-wide footer links. */
  footerLinks: z.array(NavLinkSchema).optional(),
  /**
   * Knowledge package semver — usually injected at build from package.json
   * (not authored in data/site.json).
   */
  packageVersion: z.string().optional(),
  /** ISO timestamp of the last docs build — usually injected at build. */
  updatedAt: z.string().optional(),
  /** Docify platform package version (e.g. @x12i/docify-export) — build-injected. */
  platformVersion: z.string().optional(),
});
export type SiteConfig = z.infer<typeof SiteConfigSchema>;

export const PageKindSchema = z.enum([
  "product-home",
  "docs-home",
  "audience-chooser",
  "catalog",
  "use-cases",
  "getting-started",
  "journey",
  "agents",
  "book-landing",
]);
export type PageKind = z.infer<typeof PageKindSchema>;

/** One clickable link from a journey step into a book chapter (or several). */
export const SequenceLinkSchema = z.object({
  bookId: z.string().min(1),
  audience: AudienceSchema,
  chapters: z.array(z.string().min(1)).min(1),
  label: z.string().optional(),
});
export type SequenceLink = z.infer<typeof SequenceLinkSchema>;

export const SequenceStepSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  summary: z.string().optional(),
  /** Mandatory step in the path vs optional deepening. */
  required: z.boolean().default(true),
  /** Restrict the step to one audience; omitted = both. */
  audience: AudienceSchema.optional(),
  links: z.array(SequenceLinkSchema).min(1),
});
export type SequenceStep = z.infer<typeof SequenceStepSchema>;

export const SequenceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  lead: z.string().optional(),
  steps: z.array(SequenceStepSchema).min(1),
});
export type Sequence = z.infer<typeof SequenceSchema>;

export const SequencesFileSchema = z.object({
  sequences: z.array(SequenceSchema).min(1),
});
export type SequencesFile = z.infer<typeof SequencesFileSchema>;

export const CtaSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  variant: z.enum(["primary", "secondary", "link"]).default("primary"),
});

export const HeroSchema = z.object({
  kicker: z.string().optional(),
  headline: z.string().min(1),
  lead: z.string().optional(),
  ctas: z.array(CtaSchema).default([]),
});

export const CapabilityCellSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  /** Every cell drills down — no inert boxes. */
  href: z.string().min(1),
});

export const TrackStepSchema = z.object({
  text: z.string().min(1),
  href: z.string().optional(),
});

export const TrackSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1),
  accent: z.enum(["accent", "accent-alt"]).default("accent"),
  steps: z.array(TrackStepSchema).min(1),
  note: z.string().optional(),
  cta: CtaSchema.optional(),
});

export const AudienceCardSchema = z.object({
  roleId: AudienceSchema,
  title: z.string().min(1),
  body: z.string().min(1),
  path: z.string().optional(),
  cta: CtaSchema,
});

export const InstallCommandSchema = z.object({
  label: z.string().optional(),
  command: z.string().min(1),
});

export const SectionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("capabilities"),
    title: z.string().optional(),
    cells: z.array(CapabilityCellSchema).min(1),
  }),
  z.object({
    type: z.literal("trust"),
    items: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal("featured"),
    title: z.string().optional(),
    bookIds: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal("tracks"),
    tracks: z.array(TrackSchema).min(1),
  }),
  z.object({
    type: z.literal("audience-cards"),
    cards: z.array(AudienceCardSchema).min(1),
  }),
  z.object({
    type: z.literal("note"),
    title: z.string().optional(),
    body: z.string().min(1),
  }),
  z.object({
    type: z.literal("install"),
    title: z.string().optional(),
    lead: z.string().optional(),
    /** Defaults to `npm i -D ${site.knowledgePackage}` when omitted. */
    command: z.string().optional(),
    /** Extra install lines (e.g. platform packages). */
    commands: z.array(InstallCommandSchema).default([]),
    /** Reasons to install the knowledge package (rendered under the command). */
    why: z.array(z.string().min(1)).default([]),
    /** When installing is the right move (e.g. "Give your coding agent product truth"). */
    when: z.string().optional(),
    /** What this package is NOT for (e.g. "Never a production dependency"). */
    notFor: z.string().optional(),
  }),
  z.object({
    type: z.literal("catalog-table"),
    title: z.string().optional(),
    comingSoon: z.array(z.string().min(1)).default([]),
  }),
  z.object({
    type: z.literal("use-case-lists"),
    title: z.string().optional(),
  }),
  z.object({
    /** Compact chapter index into one book (used for tutorial/start ebooks). */
    type: z.literal("tutorials"),
    title: z.string().optional(),
    lead: z.string().optional(),
    bookId: z.string().min(1),
    /** Which audience's chapter list to link; defaults to the book's first audience. */
    audience: AudienceSchema.optional(),
  }),
]);

export const SitePageSchema = z.object({
  page: PageKindSchema,
  route: z.string().min(1),
  title: z.string().min(1),
  nav: z.boolean().default(true),
  hero: HeroSchema.optional(),
  sections: z.array(SectionSchema).default([]),
  featured: z.array(z.string().min(1)).optional(),
  footer: z
    .object({
      links: z.array(NavLinkSchema).optional(),
    })
    .optional(),
  /** book-landing only */
  bookId: z.string().optional(),
  prerequisites: z.array(z.string().min(1)).optional(),
  related: z.array(z.string().min(1)).optional(),
  assets: z
    .object({
      diagrams: z.number().int().nonnegative().optional(),
      screenshots: z.number().int().nonnegative().optional(),
    })
    .optional(),
});
export type SitePage = z.infer<typeof SitePageSchema>;

export const PagesManifestSchema = z.object({
  version: z.literal(1),
  pages: z.array(
    z.object({
      page: PageKindSchema,
      route: z.string().min(1),
      file: z.string().min(1),
      title: z.string().min(1),
      bookId: z.string().optional(),
    }),
  ),
});
export type PagesManifest = z.infer<typeof PagesManifestSchema>;

export const ChapterEntrySchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  level: z.number().int().positive(),
  order: z.number().int().nonnegative(),
});
export type ChapterEntry = z.infer<typeof ChapterEntrySchema>;

export const AgentBookEntrySchema = z.object({
  id: z.string(),
  audiences: z.array(AudienceSchema),
  md: z.record(z.string()),
  pdf: z.record(z.string().nullable()),
  chapters: z.record(z.string()),
});

export const AgentUseCaseEntrySchema = z.object({
  id: z.string(),
  title: z.string(),
  md: z.string(),
  path: z.array(PathStepSchema),
});

export const AgentLibraryEntrySchema = z.object({
  md: z.string(),
  pdf: z.string().nullable(),
  byAudience: z
    .record(
      z.object({
        md: z.string(),
        pdf: z.string().nullable(),
      }),
    )
    .optional(),
});

export const AgentManifestSchema = z.object({
  version: z.literal(1),
  product: z.string(),
  site: z.string(),
  knowledgePackage: z.string(),
  /** Knowledge package semver (from product package.json at build). */
  packageVersion: z.string().optional(),
  /** ISO timestamp when this manifest/bundle was generated. */
  generatedAt: z.string().optional(),
  /** Docify platform version used to build (e.g. @x12i/docify-export). */
  platformVersion: z.string().optional(),
  roles: z.array(AudienceSchema),
  books: z.array(AgentBookEntrySchema),
  useCases: z.array(AgentUseCaseEntrySchema),
  /** Whole-library concatenated Markdown (+ optional PDF ebook). */
  library: AgentLibraryEntrySchema.optional(),
  /** Relative paths into the open knowledge tree (optional for back-compat). */
  indexes: z
    .object({
      indexMd: z.string().optional(),
      searchJson: z.string().optional(),
      /** Authored product knowledge graph (GRAPH.json) — not a code/repo map. */
      graphJson: z.string().optional(),
      graphReport: z.string().optional(),
    })
    .optional(),
  concepts: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  guides: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  scenarios: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  decisions: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  glossary: z
    .array(z.object({ id: z.string(), term: z.string(), md: z.string() }))
    .default([]),
  visuals: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  diagrams: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        md: z.string(),
        source: z.string().optional(),
      }),
    )
    .default([]),
  relationships: z
    .array(
      z.object({
        id: z.string(),
        type: z.string(),
        from: z.string(),
        to: z.string(),
      }),
    )
    .default([]),
  tutorials: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  examples: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  sampleData: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  uiClients: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  apis: z
    .array(z.object({ id: z.string(), title: z.string(), md: z.string() }))
    .default([]),
  packs: z
    .array(
      z.object({
        id: z.string(),
        type: z.string(),
        path: z.string(),
      }),
    )
    .default([]),
});
export type AgentManifest = z.infer<typeof AgentManifestSchema>;
export type AgentLibraryEntry = z.infer<typeof AgentLibraryEntrySchema>;
