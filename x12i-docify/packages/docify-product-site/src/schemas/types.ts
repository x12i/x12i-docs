/**
 * Normative TypeScript shapes for the product-site content model.
 * Port to Zod in @x12i/docify-core during monorepo integration.
 */

export type PublishConfig = {
  enabled: boolean;
  provider: "cloudflare-pages";
  projectName: string;
  baseDomain: string;
  subdomain: string;
  /** Must equal `${subdomain}.${baseDomain}` and must not start with docs. */
  hostname: string;
};

export type BrandTokens = {
  accent: string;
  accentDim: string;
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  muted: string;
  danger: string;
  warning: string;
  fontSans: string;
  fontMono: string;
};

export type NavLink = { label: string; href: string; cta?: boolean };

export type ProductSiteConfig = {
  version: 1;
  product: string;
  productName: string;
  tagline: string;
  description: string;
  logoText: string;
  knowledgePackage?: string;
  docsUrl?: string;
  primaryCta: NavLink;
  secondaryCta?: NavLink;
  nav: NavLink[];
  footerLinks: NavLink[];
  brand: BrandTokens;
  publish: PublishConfig;
  seo: {
    titleTemplate: string;
    defaultTitle: string;
    ogImage?: string;
  };
};

export type ContentStatus = "draft" | "published";

export type ContentBase = {
  id: string;
  title: string;
  summary: string;
  order?: number;
  status?: ContentStatus;
  tags?: string[];
  updated?: string;
  body?: string;
};

export type ProductFeature = ContentBase & {
  eyebrow?: string;
  href?: string;
  icon?: string;
  audience?: Array<"humans" | "agents">;
  valueProps?: string[];
  proof?: Array<{ label: string; text: string }>;
  page?: string;
};

export type ProductStory = ContentBase & {
  kind?: "positioning" | "journey" | "customer" | "agent";
  eyebrow?: string;
  highlights?: Array<{ title: string; body: string }>;
  cta?: NavLink;
};

export type ProductValue = ContentBase & {
  kind?: "pillar" | "guarantee" | "non-claim" | "principle";
  polarity?: "positive" | "negative";
  group?: string;
};

export type ProductFaqGroup = {
  id: string;
  title: string;
  order?: number;
  status?: ContentStatus;
  items: Array<{ q: string; a: string }>;
};

export type ProductGuide = ContentBase & {
  number?: string;
  chapters?: string[];
  actions?: Array<{ label: string; href: string; style?: "primary" | "secondary" }>;
  meta?: string;
};

export type ProductCommand = ContentBase & {
  group?: string;
  command: string;
  flags?: Array<{ flag: string; desc: string }>;
  example?: string;
};

export type TerminalLine = {
  text: string;
  style?: "dim" | "cmd" | "ok" | "err" | "warn" | "plain";
};

export type TerminalBlock = {
  title?: string;
  lines: TerminalLine[];
};

/** Discriminated section union — keep in sync with CONTENT-MODEL.md */
export type ProductSiteSection =
  | {
      type: "hero";
      eyebrow?: string;
      headline: string;
      sub?: string;
      installCommand?: string;
      installAlt?: string;
      tagline?: string;
      primaryCta?: NavLink;
      proof?: Array<{ label: string; text: string }>;
      proofRefs?: string[];
      terminal?: TerminalBlock;
    }
  | {
      type: "page-header";
      eyebrow?: string;
      title: string;
      sub?: string;
      jumpNav?: Array<{ label: string; href: string }>;
    }
  | {
      type: "section-intro";
      id?: string;
      label?: string;
      title: string;
      lead?: string;
      tagline?: string;
    }
  | { type: "proof-grid"; items?: Array<{ label: string; text: string }>; valueRefs?: string[] }
  | { type: "terminal"; title?: string; lines: TerminalLine[] }
  | { type: "install-command"; command: string; alt?: string }
  | {
      type: "edge-grid";
      items?: Array<{ title: string; body: string }>;
      storyRef?: string;
    }
  | { type: "feature-strip"; featureRefs: string[] }
  | {
      type: "stages";
      command?: string;
      items: Array<{ num: string; name: string; desc: string }>;
    }
  | {
      type: "arch-diagram";
      caption?: string;
      top: string[];
      core: { title: string; subtitle?: string };
      bottom: string[];
    }
  | {
      type: "cta-banner";
      title: string;
      body?: string;
      badges?: string[];
      installCommand?: string;
    }
  | { type: "bullet-grid"; items?: string[]; valueRefs?: string[] }
  | {
      type: "before-after";
      before: { title: string; items: string[]; terminal?: TerminalBlock };
      after: { title: string; items: string[]; terminal?: TerminalBlock };
    }
  | { type: "check-list"; items?: string[]; valueRefs?: string[] }
  | { type: "jump-nav"; links: Array<{ label: string; href: string }> }
  | { type: "pillar-grid"; valueRefs: string[] }
  | { type: "two-col"; left: ProductSiteSection[]; right: ProductSiteSection[] }
  | {
      type: "command-table";
      title?: string;
      rows?: Array<{ command: string; desc: string }>;
      commandRefs?: string[];
    }
  | {
      type: "command-cards";
      cards?: Array<{ label: string; command: string; note?: string }>;
      commandRefs?: string[];
    }
  | {
      type: "method-cards";
      methods: Array<{ title: string; body: string; command?: string }>;
    }
  | { type: "faq-groups"; groupRefs?: string[] }
  | { type: "guide-cards"; guideRefs?: string[] }
  | {
      type: "rec-cards";
      items: Array<{ title: string; body: string; when?: string; command?: string }>;
    }
  | { type: "story-cards"; storyRefs: string[] }
  | {
      type: "contract-split";
      left: { title: string; items: string[]; variant?: "safe" | "default" };
      right: { title: string; items: string[]; variant?: "approval" | "default" };
    }
  | { type: "guarantee-grid"; valueRefs: string[] }
  | {
      type: "compare-rows";
      rows: Array<{ left: string; right: string }>;
    }
  | { type: "area-grid"; items: Array<{ title: string; body: string }> }
  | {
      type: "ownership-groups";
      groups: Array<{
        label: string;
        names: string[];
        does: string[];
        doesNot: string[];
      }>;
    }
  | { type: "route-flow"; steps: Array<{ title: string; body: string }> }
  | { type: "markdown"; body: string }
  | { type: "feature-body"; featureRef: string }
  | { type: "story-body"; storyRef: string }
  | {
      type: "plantuml";
      id: string;
      title?: string;
      code?: string;
      codeRef?: string;
      textAlternative: string;
      howToRead: string;
    };

export type PageKind =
  | "home"
  | "why"
  | "feature"
  | "install"
  | "faq"
  | "guides"
  | "audience"
  | "catalog"
  | "custom";

export type ProductSitePage = {
  id: string;
  kind: PageKind;
  route: string;
  title: string;
  navLabel?: string;
  seoTitle?: string;
  status?: ContentStatus;
  order?: number;
  sections: ProductSiteSection[];
};

export type ProductSiteModel = {
  config: ProductSiteConfig;
  pages: ProductSitePage[];
  features: ProductFeature[];
  stories: ProductStory[];
  values: ProductValue[];
  faq: ProductFaqGroup[];
  guides: ProductGuide[];
  commands: ProductCommand[];
};

export type RenderVersion = {
  packageVersion?: string;
  generatedAt: string;
  platformVersion: string;
};

export type RenderCtx = {
  site: ProductSiteConfig;
  model: ProductSiteModel;
  page: ProductSitePage;
  route: string;
  assetBase: string;
  version: RenderVersion;
};
