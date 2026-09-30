/**
 * Derivation mappers per record kind (COPY-AUTHORING.md).
 * Only compress/reframe existing sentences; emit gaps when sources are missing.
 */
import type { CopyGap, CopySource } from "@x12i/docify-core";
import { computeSourceHash } from "../copy/hash.js";
import {
  listConceptBodies,
  loadFaqCandidates,
  paragraphs,
  readmeCapabilityBullets,
  type DeriveSources,
} from "./sources.js";
import {
  clip,
  compressBody,
  firstSentence,
  onlySourceNumbers,
  sentenceCaseTitle,
  slugifyId,
  stripSuperlatives,
  wordCount,
} from "./text.js";

export type DerivedRecord = {
  kind: "features" | "stories" | "values" | "faq" | "guides" | "pages";
  id: string;
  fileRelative: string;
  data: Record<string, unknown>;
  body: string;
  excerpts: string[];
};

function provenance(
  sources: CopySource[],
  excerpts: string[],
  derivedBy: string,
  gaps: CopyGap[],
): Record<string, unknown> {
  const hasGaps = gaps.length > 0;
  return {
    copyStatus: hasGaps ? "gap" : "derived",
    source: sources,
    sourceHash: computeSourceHash(excerpts),
    derivedAt: new Date().toISOString(),
    derivedBy,
    gaps: hasGaps ? gaps : undefined,
    status: "published",
  };
}

export function mapFeatures(
  src: DeriveSources,
  derivedBy: string,
): DerivedRecord[] {
  const concepts = listConceptBodies(src.knowledge);
  const bullets = readmeCapabilityBullets(src.readme);
  const out: DerivedRecord[] = [];

  if (concepts.length > 0) {
    let order = 10;
    for (const c of concepts) {
      const excerpts = [c.title, c.summary, c.body].filter(Boolean);
      const gaps: CopyGap[] = [];
      if (!c.summary.trim()) {
        gaps.push({
          field: "summary",
          reason: "no knowledge record or README sentence describes this capability",
        });
      }
      const summary = clip(
        onlySourceNumbers(
          stripSuperlatives(c.summary || firstSentence(c.body) || c.title),
          excerpts,
        ),
        200,
      );
      const title = sentenceCaseTitle(
        stripSuperlatives(c.title),
        60,
      );
      const valueProps = (c.tags ?? [])
        .slice(0, 3)
        .map((t) => clip(t, 70));
      const eyebrow = clip(
        (c.tags?.[0] ?? "Capability").replace(/-/g, " "),
        14,
      );
      const body = compressBody(c.body || c.summary, 3);
      out.push({
        kind: "features",
        id: c.id,
        fileRelative: `content/features/${c.id}.md`,
        excerpts,
        data: {
          id: c.id,
          title,
          summary: summary || "Gap: missing capability description",
          eyebrow: sentenceCaseTitle(eyebrow, 14),
          valueProps,
          audience: ["humans", "agents"],
          order,
          ...provenance(
            [{ kind: "knowledge", ref: `concepts/${c.id}` }],
            excerpts,
            derivedBy,
            gaps,
          ),
        },
        body: body || "",
      });
      order += 10;
    }
    return out;
  }

  let order = 10;
  for (const b of bullets.slice(0, 12)) {
    const id = slugifyId(b.title);
    const excerpts = [b.excerpt];
    out.push({
      kind: "features",
      id,
      fileRelative: `content/features/${id}.md`,
      excerpts,
      data: {
        id,
        title: sentenceCaseTitle(b.title, 60),
        summary: clip(stripSuperlatives(b.summary), 200),
        eyebrow: "Capability",
        valueProps: [],
        audience: ["humans", "agents"],
        order,
        ...provenance(
          [{ kind: "readme", ref: "README.md" }],
          excerpts,
          derivedBy,
          [],
        ),
      },
      body: compressBody(b.summary, 2),
    });
    order += 10;
  }
  return out;
}

export function mapStories(
  src: DeriveSources,
  derivedBy: string,
): DerivedRecord[] {
  const whyBook =
    src.books.find((b) => /why|overview|intro|getting/i.test(b.id + b.title)) ??
    src.books[0];
  const intro =
    whyBook?.intro ||
    paragraphs(src.readme, 3).join("\n\n") ||
    String(src.packageJson?.description ?? "");
  if (!intro.trim()) return [];

  const paras = paragraphs(intro, 4);
  const gaps: CopyGap[] = [];
  const highlights: Array<{ title: string; body: string }> = [];
  const angles = [
    { title: "Why it exists", body: paras[0] },
    { title: "What is different", body: paras[1] },
    { title: "What you get", body: paras[2] },
  ];
  for (const a of angles) {
    if (!a.body) {
      gaps.push({
        field: `highlights.${a.title}`,
        reason: `no source sentence for angle "${a.title}"`,
      });
    } else {
      highlights.push({
        title: a.title,
        body: clip(stripSuperlatives(a.body), 280),
      });
    }
  }

  const excerpts = [intro];
  const sources: CopySource[] = whyBook
    ? [{ kind: "book", ref: whyBook.dir }]
    : src.readme
      ? [{ kind: "readme", ref: "README.md" }]
      : [{ kind: "package", ref: "package.json" }];

  const id = "positioning";
  return [
    {
      kind: "stories",
      id,
      fileRelative: `content/stories/${id}.md`,
      excerpts,
      data: {
        id,
        kind: "positioning",
        title: sentenceCaseTitle(
          whyBook ? `Why ${src.productSite.config.productName}` : "Why this product",
          60,
        ),
        summary: clip(
          stripSuperlatives(firstSentence(intro)),
          200,
        ),
        highlights,
        order: 10,
        ...provenance(sources, excerpts, derivedBy, gaps),
      },
      body: compressBody(intro, 2),
    },
  ];
}

export function mapValues(
  src: DeriveSources,
  derivedBy: string,
): DerivedRecord[] {
  const out: DerivedRecord[] = [];
  const concepts = listConceptBodies(src.knowledge);
  const nonGoalish = concepts.filter((c) =>
    /non-?goal|limit|not |does not|won't|guarantee|default/i.test(
      `${c.title} ${c.summary} ${c.body}`,
    ),
  );
  let order = 10;
  const pool =
    nonGoalish.length > 0
      ? nonGoalish
      : concepts.slice(0, 4);

  for (const c of pool) {
    const excerpts = [c.title, c.summary, c.body].filter(Boolean);
    const isNon = /non-?goal|not |does not|won't|limit/i.test(
      `${c.title} ${c.summary}`,
    );
    out.push({
      kind: "values",
      id: c.id,
      fileRelative: `content/values/${c.id}.md`,
      excerpts,
      data: {
        id: c.id,
        title: sentenceCaseTitle(c.title, 60),
        summary: clip(stripSuperlatives(c.summary || firstSentence(c.body)), 200),
        kind: isNon ? "non-claim" : "pillar",
        polarity: isNon ? "negative" : "positive",
        order,
        ...provenance(
          [{ kind: "knowledge", ref: `concepts/${c.id}` }],
          excerpts,
          derivedBy,
          [],
        ),
      },
      body: compressBody(c.body || c.summary, 2),
    });
    order += 10;
  }

  if (out.length === 0 && src.readme) {
    const paras = paragraphs(src.readme, 2);
    if (paras[0]) {
      const id = "core-promise";
      const excerpts = [paras[0]];
      out.push({
        kind: "values",
        id,
        fileRelative: `content/values/${id}.md`,
        excerpts,
        data: {
          id,
          title: "Core promise",
          summary: clip(stripSuperlatives(firstSentence(paras[0])), 200),
          kind: "pillar",
          polarity: "positive",
          order: 10,
          ...provenance(
            [{ kind: "readme", ref: "README.md" }],
            excerpts,
            derivedBy,
            [],
          ),
        },
        body: compressBody(paras[0], 2),
      });
    }
  }
  return out;
}

export function mapFaq(
  src: DeriveSources,
  derivedBy: string,
): DerivedRecord[] {
  const items = loadFaqCandidates(src.libraryRoot);
  if (items.length === 0) {
    // Derive light FAQ from package description + first feature concept
    const concepts = listConceptBodies(src.knowledge);
    const qas: Array<{ q: string; a: string; ref: string }> = [];
    if (src.packageJson?.description) {
      qas.push({
        q: `What is ${src.productSite.config.productName}?`,
        a: clip(stripSuperlatives(String(src.packageJson.description)), 400),
        ref: "package.json",
      });
    }
    if (concepts[0]?.summary) {
      qas.push({
        q: `What does ${concepts[0].title} provide?`,
        a: clip(stripSuperlatives(concepts[0].summary), 400),
        ref: `concepts/${concepts[0].id}`,
      });
    }
    if (qas.length === 0) return [];
    const excerpts = qas.map((x) => `${x.q}\n${x.a}`);
    const trimmed = qas.map((x) => ({
      q: x.q,
      a:
        wordCount(x.a) > 60
          ? clip(x.a, 360)
          : x.a,
    }));
    return [
      {
        kind: "faq",
        id: "getting-started",
        fileRelative: "content/faq/getting-started.md",
        excerpts,
        data: {
          id: "getting-started",
          title: "Getting started",
          items: trimmed,
          order: 10,
          ...provenance(
            qas.map((x) =>
              x.ref === "package.json"
                ? { kind: "package" as const, ref: x.ref }
                : { kind: "knowledge" as const, ref: x.ref },
            ),
            excerpts,
            derivedBy,
            [],
          ),
        },
        body: "",
      },
    ];
  }

  const trimmed = items.slice(0, 12).map((x) => ({
    q: x.q,
    a: wordCount(x.a) > 60 ? clip(firstSentence(x.a) + " See docs for depth.", 400) : x.a,
  }));
  const excerpts = items.map((x) => `${x.q}\n${x.a}`);
  return [
    {
      kind: "faq",
      id: "getting-started",
      fileRelative: "content/faq/getting-started.md",
      excerpts,
      data: {
        id: "getting-started",
        title: "Getting started",
        items: trimmed,
        order: 10,
        ...provenance(
          items.map((x) => ({ kind: "knowledge" as const, ref: x.ref })),
          excerpts,
          derivedBy,
          [],
        ),
      },
      body: "",
    },
  ];
}

export function mapGuides(
  src: DeriveSources,
  derivedBy: string,
): DerivedRecord[] {
  const docsUrl = src.productSite.config.docsUrl ?? "";
  return src.books.map((b, i) => {
    const excerpts = [b.title, b.intro, ...b.chapters].filter(Boolean);
    const gaps: CopyGap[] = [];
    if (b.chapters.length === 0) {
      gaps.push({
        field: "chapters",
        reason: "book has no chapter titles in BOOK.md",
      });
    }
    const href = docsUrl
      ? `${docsUrl.replace(/\/$/, "")}/${b.dir}/`
      : `/${b.id}`;
    return {
      kind: "guides" as const,
      id: b.id,
      fileRelative: `content/guides/${b.id}.md`,
      excerpts,
      data: {
        id: b.id,
        title: sentenceCaseTitle(b.title, 60),
        summary: clip(
          stripSuperlatives(firstSentence(b.intro) || b.title),
          200,
        ),
        chapters: b.chapters.slice(0, 12),
        actions: [{ label: "Open book", href, style: "primary" }],
        order: (i + 1) * 10,
        ...provenance(
          [{ kind: "book", ref: b.dir }],
          excerpts,
          derivedBy,
          gaps,
        ),
      },
      body: compressBody(b.intro, 2),
    };
  });
}

/**
 * Pages: refresh section copy on existing scaffold pages when sources exist.
 * Does not invent new section types.
 */
export function mapPages(
  src: DeriveSources,
  derivedBy: string,
): DerivedRecord[] {
  const product = src.productSite.config.productName;
  const tagline =
    src.productSite.config.tagline ||
    String(src.packageJson?.description ?? "") ||
    firstSentence(src.readme);
  const desc =
    String(src.packageJson?.description ?? "") ||
    paragraphs(src.readme, 1)[0] ||
    tagline;
  if (!tagline.trim()) return [];

  const excerpts = [tagline, desc, src.readme.slice(0, 800)].filter(Boolean);
  const sources: CopySource[] = [];
  if (src.packageJson?.description) {
    sources.push({ kind: "package", ref: "package.json" });
  }
  if (src.readme) sources.push({ kind: "readme", ref: "README.md" });
  if (sources.length === 0) {
    sources.push({ kind: "site-config", ref: "product-site.json" });
  }

  const out: DerivedRecord[] = [];
  for (const page of src.productSite.pages) {
    const sections = (page.sections ?? []).map((s) => {
      const sec = { ...s } as Record<string, unknown>;
      if (sec.type === "hero") {
        const accentWord = product.split(/\s+/)[0] || product;
        const headline = clip(
          `{{accent}}${accentWord}{{/accent}} — ${stripSuperlatives(firstSentence(tagline))}`,
          70,
        );
        sec.headline = headline;
        if (desc) sec.sub = clip(stripSuperlatives(desc), 160);
      }
      return sec;
    });
    out.push({
      kind: "pages",
      id: page.id,
      fileRelative: `content/pages/${page.id}.md`,
      excerpts,
      data: {
        id: page.id,
        kind: page.kind,
        route: page.route,
        title: page.title,
        navLabel: page.navLabel,
        seoTitle: page.seoTitle,
        order: page.order,
        sections,
        ...provenance(sources, excerpts, derivedBy, []),
      },
      body: page.body ?? "",
    });
  }
  return out;
}

export function deriveAllRecords(
  src: DeriveSources,
  derivedBy: string,
  only?: Set<string>,
): DerivedRecord[] {
  const all: DerivedRecord[] = [];
  const want = (k: string) => !only || only.has(k);
  if (want("features")) all.push(...mapFeatures(src, derivedBy));
  if (want("stories")) all.push(...mapStories(src, derivedBy));
  if (want("values")) all.push(...mapValues(src, derivedBy));
  if (want("faq")) all.push(...mapFaq(src, derivedBy));
  if (want("guides")) all.push(...mapGuides(src, derivedBy));
  if (want("pages")) all.push(...mapPages(src, derivedBy));
  return all;
}
