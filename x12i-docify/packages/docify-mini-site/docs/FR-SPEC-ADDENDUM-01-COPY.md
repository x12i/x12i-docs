# FR Addendum 01 — Copy derivation, lint, and approval

**Extends:** `FR-SPEC.md` (adds FR-19 … FR-28, and amends §3 non-goals, §9 acceptance criteria)  
**Reason:** implementation raised the open question *"who writes the real marketing copy?"* — the platform needs a deterministic answer, not per-product hand-authoring.  
**Policy source:** `COPY-AUTHORING.md` (normative for wording rules)

---

## Amendment to §3 Non-goals

Add:

> 7. **Not a copywriting service.** Docify derives copy from a product's existing docs and blocks unapproved or placeholder copy. It does not invent facts, and it does not require the platform team to write per-product marketing text.

## Amendment to §5 User stories

Add:

- **US-C1** As a product owner, `docify product-site derive` fills my mini-site with draft copy taken from my existing docs, so I never start from `Acme`.
- **US-C2** As a product owner, I can see exactly which records still need my review.
- **US-C3** As a reviewer, each derived line tells me which source it came from.
- **US-C4** As a platform engineer, no build can publish placeholder or unapproved copy.
- **US-C5** As a product owner, when my docs change I get told which marketing copy drifted.
- **US-C6** As an agent working for the owner, I can approve copy programmatically with an audit trail.

---

## New functional requirements

### FR-19 Copy lifecycle states

Every product-site content record SHALL carry `copyStatus`:

| State | Meaning | Publishable |
|---|---|---|
| `placeholder` | scaffold sample text | no |
| `derived` | generated from sources, unreviewed | no |
| `gap` | required field had no source | no |
| `approved` | human/owner-agent signed off | yes |

Default when the field is absent: `placeholder` for records inside the shipped scaffold, `derived` for records written by `derive`, otherwise `approved` is **never** implied — absent status on a hand-written file SHALL be treated as `derived` (requires explicit approval).

### FR-20 Provenance fields

Records SHALL support:

```yaml
copyStatus: derived
source:
  - kind: knowledge        # knowledge | book | readme | cli | package | site-config | owner
    ref: capabilities/safe-publish
    lines: "12-18"          # optional
sourceHash: sha256:ab12…    # hash of concatenated source excerpts
derivedAt: 2026-07-30T14:02:11Z
derivedBy: docify@0.9.0
approvedBy: ami            # set by approve
approvedAt: 2026-07-30T15:10:00Z
gaps:
  - field: summary
    reason: no source sentence describes the business effect
```

`source` is REQUIRED for `derived` and `approved`-after-derive records. Hand-authored records MAY use `source: [{ kind: owner }]`.

### FR-21 `derive` command

`docify product-site derive [dir]` SHALL:

1. Load the product's Docify knowledge, books, README, command catalog, `package.json`, and docs `site.json`.
2. Produce or refresh records per the mapping in `COPY-AUTHORING.md` § Derivation rules.
3. Respect source precedence; emit `gap` records instead of invented copy.
4. Write `copyStatus: derived`, `source`, `sourceHash`, `derivedAt`, `derivedBy`.
5. Never overwrite `approved` records unless `--force`; with `--force` write `{id}.derived.md` alongside for diff.
6. Support `--only features,stories,values,faq,guides,pages` and `--id <id>`.
7. Be deterministic for identical inputs (same ordering, same ids, stable hashes).
8. Exit non-zero if zero records could be derived (signals a missing/unindexed docs library).

Flags: `--dry-run`, `--force`, `--only`, `--id`, `--json`.

### FR-22 Derivation must not invent

The deriver SHALL only compress, reorder, and reframe sentences present in sources. It SHALL NOT emit:

- capabilities, integrations, or limits absent from sources
- numbers, percentages, dates, prices, SLAs, or certifications absent from sources
- customer names, quotes, logos, or testimonials (always owner-supplied)
- competitor names
- superlatives without a quoted source

Violations are enforced by lint (FR-23) at build time, independent of how copy was produced.

### FR-23 Copy lint

`docify validate product-site` SHALL run a copy lint with these rules:

| Rule id | Check | Severity |
|---|---|---|
| `placeholder-token` | banned tokens present (see FR-24) | error |
| `placeholder-status` | any record `copyStatus: placeholder` | error |
| `unapproved` | any record `derived` when target is publish | error at publish, warning at build |
| `open-gap` | any record `copyStatus: gap` or non-empty `gaps` | error |
| `missing-source` | `derived`/`approved` record without `source` | error |
| `summary-length` | feature/story/value `summary` > 200 chars | error |
| `title-length` | `title` > 60 chars | warning |
| `valueprop-length` | any `valueProps[]` > 70 chars | warning |
| `faq-answer-length` | FAQ answer > 60 words | warning |
| `hero-accent` | hero headline has 0 or >1 `{{accent}}` span | warning |
| `emoji` | emoji in any rendered copy | error |
| `superlative` | superlative list hit without quoted source | warning |
| `competitor` | configured competitor names present | error |
| `unknown-command` | terminal/command copy references a command absent from the command catalog | error |
| `docs-prefix-link` | product-site internal link points at `docs.` host for content that exists locally | warning |
| `duplicate-summary` | two records share an identical summary | warning |

Lint output SHALL be file+field precise and available as `--json`. `--strict` promotes warnings to errors (recommended in CI).

### FR-24 Banned token list

Minimum banned set (case-insensitive, word-boundary):

```
acme, acme corp, lorem ipsum, todo, tbd, fixme, xxx, placeholder,
your product here, product name here, {{product}}, <product>,
example.com (in publish/nav config), foo bar, coming soon
```

`example.com` is allowed only inside the shipped scaffold, which is excluded from product builds. The list SHALL be extendable via `productSite.lint.bannedTokens` and reducible only with an explicit `allow` entry carrying a reason string.

### FR-25 `review` command

`docify product-site review [dir]` SHALL print a table of records needing attention: id, kind, `copyStatus`, gap count, source summary, and file path. Supports `--json` and `--kind`. Exit code 0 always (informational).

### FR-26 `approve` command

`docify product-site approve [dir]` SHALL:

1. Accept `--id <id>` (repeatable), `--kind <kind>`, or `--all`.
2. Refuse to approve records failing `placeholder-token`, `open-gap`, or `missing-source`.
3. Set `copyStatus: approved`, `approvedBy` (from `--by`, `$DOCIFY_APPROVER`, or git user), `approvedAt`.
4. Support `--revoke` to return a record to `derived`.
5. Print a one-line audit summary per record; `--json` supported.

Approval is recorded **in the content file** (git-auditable). No external state store.

### FR-27 Drift detection

`docify product-site drift [dir]` SHALL recompute `sourceHash` for each derived/approved record and report:

- `stale` — source changed since derivation
- `orphan` — source no longer exists
- `fresh` — unchanged

Warning by default; `--strict` exits non-zero. Recommended as a scheduled CI job, not a publish blocker.

### FR-28 Publish gate

`docify publish product-site preflight|deploy` SHALL fail when any record is `placeholder`, `derived`, or `gap`, or when copy lint reports errors. Failure output SHALL name the blocking records and the exact remediation command (`docify product-site review .`, then `approve`).

---

## Scaffold changes (amends FR-14)

1. Every scaffold record SHALL declare `copyStatus: placeholder`.
2. `scaffold/product-site/data/product-site.json` SHALL keep `publish.enabled: false` and MAY keep `example.com`, since scaffold is excluded from product builds.
3. `docify scaffold product-site` SHALL print next steps ending with: run `derive`, then `review`, then `approve`.
4. Scaffold README SHALL state that placeholder copy cannot be published.

## Content-model changes (amends CONTENT-MODEL.md)

Add to shared front matter: `copyStatus`, `source`, `sourceHash`, `derivedAt`, `derivedBy`, `approvedBy`, `approvedAt`, `gaps`. Add validation rules 11–14:

11. `copyStatus` ∈ `placeholder | derived | gap | approved`.
12. `derived`/`approved` records require non-empty `source`.
13. `gaps` MUST be empty for `approved`.
14. Copy lint (FR-23) MUST pass with zero errors for build, and zero warnings under `--strict`.

## Amendment to §9 Acceptance criteria

Add:

11. Running `derive` on a Docified product with books + README produces features, stories, values, FAQ, and guides with populated `source` fields and zero `Acme` tokens.
12. A record left as `derived` blocks `publish preflight` with a message naming the record.
13. Introducing the word `Acme` anywhere in content fails `validate` with file+field precision.
14. A capability absent from docs yields a `gap` record, not invented copy.
15. Editing a source docs chapter makes `drift` report that record `stale`.
16. `approve --all` on a clean tree lets `build` and `publish preflight` pass.
17. `derive` twice with unchanged sources produces byte-identical files.

## Implementation notes

| Package | Addition |
|---|---|
| `@x12i/docify-core` | copy lifecycle + provenance schema fields, lint rule types |
| `@x12i/docify-product-site` | `lint/` (rules), `derive/` (mappers per kind), status helpers |
| `@x12i/docify-export` | `deriveProductSiteCopy`, `lintProductSiteCopy`, `approveProductSiteCopy`, `driftProductSiteCopy`; publish gate |
| `@x12i/docify` CLI | `product-site derive|review|approve|drift`, lint wired into `validate` |
| `@x12i/docify-sdk` | expose `copyStatus` + `source` so agents can query what needs review |

Suggested phase placement: **Phase 1.5** — after MVP render, before publish (Phase 3), since publish depends on the gate.

## Agent instructions to add to the Docify repo

Add to the repo's agent guidance file (`AGENTS.md` / `CLAUDE.md`) under a `Product-site copy` heading:

```md
## Product-site copy

- Never hand-write marketing copy for a product into the platform or into another product's library.
- To populate a product mini-site: run `docify product-site derive .`, then `review`, then have the owner `approve`.
- Derivation may only reuse sentences that exist in that product's knowledge, books, README, CLI help, or package metadata.
- If a required field has no source, emit a `gap` — do not invent capabilities, numbers, customers, or guarantees.
- Never leave `Acme`, `example.com`, `TODO`, or lorem text in a product library; validate will fail.
- Do not weaken or bypass copy lint, the placeholder token list, or the publish approval gate to make a build pass.
```
