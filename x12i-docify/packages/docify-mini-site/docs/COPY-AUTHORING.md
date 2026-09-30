# Copy authoring for product mini-sites

**Answers the open question:** *"Who writes the real marketing copy — the implementer, or the product owner?"*

## Decision (normative)

**Neither writes it from scratch, and no human is the bottleneck.**

Docify **derives a first draft** of every product-site record from content the product already owns (docs books, knowledge, README, catalog, CLI help), marks it `copyStatus: derived`, and blocks publish until a human or owning agent **approves** it. Placeholder copy (`Acme`, lorem, `TODO`) must fail validation.

So the rule is:

| Step | Owner | Artifact |
|---|---|---|
| 1. Derive draft copy | **Docify** (`docify product-site derive`) | `content/**/*.md` with `copyStatus: derived` |
| 2. Edit / sharpen positioning | Product owner (human) or an agent acting for them | same files, `copyStatus: approved` |
| 3. Enforce | **Docify** (`validate`, `verify`, `publish preflight`) | build fails on placeholder or unapproved copy |

Implementers of the Docify platform never hand-write per-product marketing copy into the platform. Product owners never start from an empty page.

## Why derivation, not free writing

1. **Truth already exists.** A Docified product has books, knowledge records, README, and CLI help. Marketing copy is a *projection* of that, not new facts.
2. **No invented claims.** Derivation may only compress and reframe existing sentences. It may not introduce capabilities, metrics, customers, or guarantees that are absent from source.
3. **Traceable.** Each derived record stores `source` provenance so reviewers can check the claim.
4. **Reproducible.** Re-running derivation after docs change surfaces drift instead of silently going stale.

## Source precedence

When deriving a record, use the highest-precedence source that covers the field:

| Rank | Source | Typical target |
|---|---|---|
| 1 | Docify knowledge records (capabilities, guarantees, limits) | features, values |
| 2 | Docify books / chapters (intro, why, safety chapters) | stories, why page, feature bodies |
| 3 | `README.md` of the product package | hero headline/sub, install, tagline |
| 4 | CLI help / command catalog (`--help`, command records) | command tables, install page |
| 5 | `package.json` (`description`, `name`, `repository`) | SEO description, product/productName |
| 6 | Existing docs site config (`data/site.json`) | brand tokens, docs URL |

If **no** source covers a required field, Docify writes a **typed gap marker** instead of inventing copy:

```yaml
copyStatus: gap
gaps:
  - field: summary
    reason: no knowledge record or README sentence describes this capability
```

Gap markers fail `validate` with a precise message naming the file and field. They never reach a build.

## Derivation rules per record kind

### Features (`content/features/{id}.md`)

- One feature per **capability** knowledge record or per top-level README capability bullet.
- `title` — outcome phrasing, imperative or declarative, ≤ 60 chars. Derived from the capability name plus its stated benefit. Never a command name alone.
- `summary` — ≤ 200 chars, single sentence, derived from the capability description. Must state the *business effect*, not the mechanism, when the source provides one.
- `eyebrow` — the knowledge record's domain/group, title-cased, ≤ 14 chars.
- `valueProps` — up to 3, each lifted from a source bullet, ≤ 70 chars.
- `body` — 1–3 short paragraphs compressed from the corresponding book chapter or README section. No new claims.

### Stories (`content/stories/{id}.md`)

- Derive `kind: positioning` from the docs "why"/intro chapter.
- `highlights` map to exactly three angles when available: **why it exists**, **what is different**, **what you get**. If a source is missing for one angle, emit a gap rather than filler.
- Customer stories are **never** derived. They require attributed source material supplied by the owner; absent that, the section is omitted.

### Values (`content/values/{id}.md`)

- Derive from stated guarantees, defaults, and non-goals.
- Non-goals become `kind: non-claim` records so the site can say what the product does *not* do — high trust value, zero invention risk.
- Any value implying compliance, certification, uptime, or benchmark numbers must come from an explicit source line; otherwise gap.

### FAQ (`content/faq/*.md`)

- Derive from docs FAQ, troubleshooting chapters, and repeated "note/caution" callouts.
- Answers ≤ 60 words, linking to the docs surface for depth rather than duplicating it.

### Guides (`content/guides/*.md`)

- One card per docs book. `chapters` from the book's chapter titles. `actions[0]` links to the docs hostname route for that book.
- Never invent page counts or PDF assets; `meta` only from real artifacts.

### Pages (`content/pages/*.md`)

- Derivation fills **section data**, never new section types.
- Hero `headline` uses one `{{accent}}…{{/accent}}` span, ≤ 70 chars total.
- Terminal blocks may only contain commands that exist in the command catalog or CLI help, with realistic output lines.

## Tone and constraints

| Constraint | Rule |
|---|---|
| Person | Second person for benefits ("you ship"), third for the product |
| Superlatives | Forbidden unless quoted from a source with attribution |
| Numbers | Only if present in a source; otherwise omit |
| Competitors | Never named |
| Jargon | Allowed only if the docs define it |
| Length | Enforced by lint (see below) |
| Emoji | Forbidden |
| Sentence case | Titles in sentence case, mono labels uppercase via CSS only |

## Approval workflow

```
docify product-site derive .          # writes/refreshes derived records (+ .versions backups)
docify product-site review .          # lists derived + gap records needing attention
# Agent shows the draft to the owner and asks: approve / edit / replace
docify product-site approve . --all --by <owner>   # or --id safe-defaults
docify validate product-site .
docify build product-site .
docify publish product-site preflight|deploy    # blocked unless all records approved
```

`approve` sets `copyStatus: approved` and stamps `approvedBy` / `approvedAt`. It refuses to approve records that still contain placeholder tokens or open gaps.

**Agent-mediated review:** the owner does not have to discover the approve command themselves. After derive, the agent must show the marketing copy (or a review summary), ask the owner to approve / edit / replace, and only then run `approve` with an explicit owner confirmation. Never silently auto-approve.

## Version backups

When derive (or an owner replace) updates an existing **non-placeholder** record, the previous file is copied to `content/<kind>/.versions/<id>.<ISO8601>.md` so changes can be undone. Placeholder overwrites skip backup. With `--force` on approved records, the live file is backed up and the new draft is written as `{id}.derived.md` for diffing.

## Placeholder policy

The `Acme` scaffold is a **teaching artifact only**. It must never be publishable.

- Scaffold records ship with `copyStatus: placeholder`.
- `validate` fails when any record is `placeholder`, or when copy matches the banned-token list, or when `product` is still `acme`.
- `derive` overwrites placeholder records without asking; it never overwrites `approved` records unless `--force`, and then it writes to `*.derived.md` beside the original for diffing.

## Drift detection

Each derived record stores a `sourceHash`. `docify product-site drift .` reports records whose source changed since derivation, so marketing copy tracks docs updates instead of rotting. Recommended in CI as a warning, not a failure.

## Who does what — summary table

| Question | Answer |
|---|---|
| Who writes the first draft? | Docify, by derivation from the product's own docs |
| Who owns final wording? | The product owner (human or their agent) |
| Can the platform implementer write product copy? | No — only the derivation rules and lint |
| What if docs lack the material? | Gap marker → validation error → owner supplies one source line |
| Can a site publish with placeholders? | No, blocked at validate and publish preflight |
| What about Memorix and Docify's own sites? | Same pipeline — derive from their docs, then approve |
