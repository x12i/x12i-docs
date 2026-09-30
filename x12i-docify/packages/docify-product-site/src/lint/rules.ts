/**
 * Copy lint rules (FR-23, FR-24).
 */
import type {
  CopyLintIssue,
  ProductSiteConfig,
  ProductSiteModel,
} from "@x12i/docify-core";
import { DEFAULT_BANNED_TOKENS } from "@x12i/docify-core";
import { effectiveCopyStatus, hasOpenGaps } from "../copy/lifecycle.js";
import { wordCount } from "../derive/text.js";

const SUPERLATIVE_RE =
  /\b(best|fastest|#1|number one|world[- ]class|unmatched|unparalleled|revolutionary|groundbreaking|ultimate|perfect)\b/i;

const EMOJI_RE =
  /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

function issue(
  ruleId: string,
  severity: "error" | "warning",
  message: string,
  extra?: Partial<CopyLintIssue>,
): CopyLintIssue {
  return { ruleId, severity, message, ...extra };
}

function bannedList(config: ProductSiteConfig): string[] {
  const extra = config.lint?.bannedTokens ?? [];
  const allow = new Set(
    (config.lint?.allow ?? []).map((a) => a.token.toLowerCase()),
  );
  const base = [...DEFAULT_BANNED_TOKENS, ...extra].map((t) =>
    t.toLowerCase(),
  );
  // example.com only banned outside scaffold — always check product config fields
  const withExample = [...base, "example.com"];
  return withExample.filter((t) => !allow.has(t));
}

function findBannedToken(text: string, tokens: string[]): string | null {
  const lower = text.toLowerCase();
  for (const t of tokens) {
    if (t.includes(" ")) {
      if (lower.includes(t)) return t;
      continue;
    }
    const re = new RegExp(
      `(^|[^a-z0-9])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`,
      "i",
    );
    if (re.test(text)) return t;
  }
  return null;
}

function walkStrings(
  value: unknown,
  path: string,
  visit: (s: string, field: string) => void,
): void {
  if (typeof value === "string") {
    visit(value, path);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => walkStrings(v, `${path}[${i}]`, visit));
    return;
  }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === "source" || k === "sourceHash" || k === "derivedBy") continue;
      walkStrings(v, path ? `${path}.${k}` : k, visit);
    }
  }
}

type RecordLike = {
  id: string;
  title?: string;
  summary?: string;
  copyStatus?: string;
  source?: unknown[];
  gaps?: unknown[];
  valueProps?: string[];
  body?: string;
  sections?: unknown[];
  items?: Array<{ q: string; a: string }>;
};

function lintRecord(
  kind: string,
  rec: RecordLike,
  file: string,
  model: ProductSiteModel,
  target: "build" | "publish",
  banned: string[],
  competitors: string[],
): CopyLintIssue[] {
  const issues: CopyLintIssue[] = [];
  const status = effectiveCopyStatus(rec as never);
  const base = { file, id: rec.id, kind };

  if (status === "placeholder") {
    issues.push(
      issue(
        "placeholder-status",
        "error",
        `Record "${rec.id}" has copyStatus placeholder`,
        base,
      ),
    );
  }

  if (status === "gap" || hasOpenGaps(rec as never)) {
    issues.push(
      issue(
        "open-gap",
        "error",
        `Record "${rec.id}" has open gaps`,
        { ...base, field: "gaps" },
      ),
    );
  }

  if (status === "derived") {
    issues.push(
      issue(
        "unapproved",
        target === "publish" ? "error" : "warning",
        `Record "${rec.id}" is derived and not yet approved`,
        base,
      ),
    );
  }

  if (
    (status === "derived" || status === "approved") &&
    (!rec.source || rec.source.length === 0)
  ) {
    issues.push(
      issue(
        "missing-source",
        "error",
        `Record "${rec.id}" missing source provenance`,
        { ...base, field: "source" },
      ),
    );
  }

  if (rec.summary && rec.summary.length > 200) {
    issues.push(
      issue(
        "summary-length",
        "error",
        `summary exceeds 200 chars (${rec.summary.length})`,
        { ...base, field: "summary" },
      ),
    );
  }

  if (rec.title && rec.title.length > 60) {
    issues.push(
      issue(
        "title-length",
        "warning",
        `title exceeds 60 chars (${rec.title.length})`,
        { ...base, field: "title" },
      ),
    );
  }

  for (const [i, vp] of (rec.valueProps ?? []).entries()) {
    if (vp.length > 70) {
      issues.push(
        issue(
          "valueprop-length",
          "warning",
          `valueProps[${i}] exceeds 70 chars`,
          { ...base, field: `valueProps[${i}]` },
        ),
      );
    }
  }

  for (const [i, item] of (rec.items ?? []).entries()) {
    if (wordCount(item.a) > 60) {
      issues.push(
        issue(
          "faq-answer-length",
          "warning",
          `FAQ answer exceeds 60 words`,
          { ...base, field: `items[${i}].a` },
        ),
      );
    }
  }

  // Hero accent
  for (const sec of (rec.sections ?? []) as Array<Record<string, unknown>>) {
    if (sec.type !== "hero") continue;
    const headline = String(sec.headline ?? "");
    const opens = (headline.match(/\{\{accent\}\}/g) ?? []).length;
    const closes = (headline.match(/\{\{\/accent\}\}/g) ?? []).length;
    if (opens !== 1 || closes !== 1) {
      issues.push(
        issue(
          "hero-accent",
          "warning",
          `hero headline must have exactly one {{accent}} span`,
          { ...base, field: "sections.hero.headline" },
        ),
      );
    }
  }

  walkStrings(rec, "", (text, field) => {
    const tok = findBannedToken(text, banned);
    if (tok) {
      // example.com allowed only when publish.enabled is false (scaffold)
      if (
        tok === "example.com" &&
        !model.config.publish.enabled &&
        status === "placeholder"
      ) {
        return;
      }
      issues.push(
        issue(
          "placeholder-token",
          "error",
          `Banned token "${tok}" in ${field || "content"}`,
          { ...base, field: field || undefined },
        ),
      );
    }
    if (EMOJI_RE.test(text)) {
      issues.push(
        issue("emoji", "error", `Emoji found in ${field || "content"}`, {
          ...base,
          field: field || undefined,
        }),
      );
    }
    if (SUPERLATIVE_RE.test(text) && !/"[^"]*"/.test(text)) {
      issues.push(
        issue(
          "superlative",
          "warning",
          `Superlative without quoted source in ${field || "content"}`,
          { ...base, field: field || undefined },
        ),
      );
    }
    for (const c of competitors) {
      if (c && new RegExp(`\\b${c.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}\\b`, "i").test(text)) {
        issues.push(
          issue(
            "competitor",
            "error",
            `Competitor name "${c}" found`,
            { ...base, field: field || undefined },
          ),
        );
      }
    }
  });

  // unknown-command in terminal sections
  const known = new Set(
    model.commands.flatMap((c) => [
      c.command,
      c.command.split(/\s+/)[0],
      ...c.command.split(/\s+/),
    ]),
  );
  for (const sec of (rec.sections ?? []) as Array<Record<string, unknown>>) {
    if (sec.type !== "terminal" && sec.type !== "install-command") continue;
    const lines =
      (sec.lines as Array<{ text?: string }> | undefined) ??
      (sec.command ? [{ text: String(sec.command) }] : []);
    for (const line of lines) {
      const text = String(line.text ?? "");
      const cmdMatch = text.match(
        /\b(docify|npm|npx|pnpm|yarn|node)\s+([a-z0-9:-]+)/i,
      );
      if (!cmdMatch) continue;
      const full = `${cmdMatch[1]} ${cmdMatch[2]}`.toLowerCase();
      if (model.commands.length === 0) continue;
      const ok =
        known.has(text.trim()) ||
        [...known].some((k) => full.includes(String(k).toLowerCase()));
      if (!ok && /docify\s+/.test(text) && model.commands.length > 0) {
        const sub = text.replace(/^.*\bdocify\s+/, "docify ").trim();
        if (![...known].some((k) => sub.startsWith(String(k)))) {
          issues.push(
            issue(
              "unknown-command",
              "error",
              `Command not in catalog: ${text.slice(0, 80)}`,
              { ...base, field: "sections.terminal" },
            ),
          );
        }
      }
    }
  }

  // docs-prefix-link
  walkStrings(rec, "", (text, field) => {
    if (/https?:\/\/docs\./i.test(text) && /href/i.test(field)) {
      issues.push(
        issue(
          "docs-prefix-link",
          "warning",
          `Internal link points at docs. host: ${text.slice(0, 80)}`,
          { ...base, field },
        ),
      );
    }
  });

  return issues;
}

export function collectCopyLintIssues(
  model: ProductSiteModel,
  opts?: {
    target?: "build" | "publish";
    filePaths?: Map<string, string>;
  },
): CopyLintIssue[] {
  const target = opts?.target ?? "build";
  const banned = bannedList(model.config);
  const competitors = model.config.lint?.competitors ?? [];
  const issues: CopyLintIssue[] = [];
  const pathFor = (kind: string, id: string) =>
    opts?.filePaths?.get(`${kind}:${id}`) ?? `content/${kind}/${id}.md`;

  // Config-level product name acme
  if (/^acme$/i.test(model.config.product) && model.config.publish.enabled) {
    issues.push(
      issue(
        "placeholder-token",
        "error",
        `product is still "acme"`,
        { field: "product", file: "data/product-site.json" },
      ),
    );
  }

  const groups: Array<[string, RecordLike[]]> = [
    ["features", model.features as RecordLike[]],
    ["stories", model.stories as RecordLike[]],
    ["values", model.values as RecordLike[]],
    ["faq", model.faq as RecordLike[]],
    ["guides", model.guides as RecordLike[]],
    ["pages", model.pages as RecordLike[]],
    ["commands", model.commands as RecordLike[]],
  ];

  const summaries = new Map<string, string[]>();

  for (const [kind, records] of groups) {
    for (const rec of records) {
      issues.push(
        ...lintRecord(
          kind,
          rec,
          pathFor(kind, rec.id),
          model,
          target,
          banned,
          competitors,
        ),
      );
      if (rec.summary) {
        const key = rec.summary.trim().toLowerCase();
        const list = summaries.get(key) ?? [];
        list.push(`${kind}:${rec.id}`);
        summaries.set(key, list);
      }
    }
  }

  for (const [, ids] of summaries) {
    if (ids.length > 1) {
      issues.push(
        issue(
          "duplicate-summary",
          "warning",
          `Duplicate summary shared by ${ids.join(", ")}`,
        ),
      );
    }
  }

  return issues;
}
