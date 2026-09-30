# Agent instructions to add to the Docify repo

Paste into the Docify repo's agent guidance file (`AGENTS.md` / `CLAUDE.md`). This is the rule set that answers "who writes the marketing copy" for anyone — human or agent — working in the repo.

```md
## Product-site copy

Docify product mini-sites (`{product}.{domain}`) carry marketing copy. Copy is **derived from the product's own docs**, then approved by the owner. Nobody hand-writes it into the platform.

**Do**
- Populate a mini-site with: `docify product-site derive .` → `docify product-site review .` → show the owner the draft and ask approve / edit / replace → only then `docify product-site approve . --by <owner>`
- Derive only from that product's knowledge records, books, README, CLI help, and package metadata.
- Emit a `gap` when a required field has no source, and report it to the owner.
- Keep `copyStatus` accurate: `placeholder` → `derived` → `approved`.
- Record `source` provenance on every derived record.
- When updating existing non-placeholder copy, keep `.versions/` backups for undo.
- Run `docify product-site drift .` after docs changes and report stale copy.
- Create marketing copy if the site is missing; if updating, back up the previous version first.

**Do not**
- Do not write marketing copy for a product from your own knowledge or from the web.
- Do not invent capabilities, integrations, numbers, percentages, prices, SLAs, certifications, customers, quotes, or logos.
- Do not name competitors.
- Do not leave `Acme`, `example.com`, `TODO`, `TBD`, `lorem ipsum`, or `placeholder` in a product library.
- Do not mark copy `approved` on the owner's behalf unless they explicitly asked; approval is auditable (`approvedBy`, `approvedAt`).
- Do not weaken copy lint, shrink the banned-token list, or bypass the publish approval gate to make a build pass. If a gate blocks you, report the blocking records instead.
- Do not fork product-site templates or CSS per product; brand only via `data/product-site.json`.

**Hostnames**
- Product site: `{product}.{domain}` (e.g. `memorix.x12i.com`) — never prefixed with `docs.`
- Docs site: `docs.{product}.{domain}` — unchanged

**When asked "who should write the copy?"** — the answer is already decided: Docify derives the draft, the product owner approves. Follow `docs/COPY-AUTHORING.md`.
```

## Optional: ship as a Docify skill/knowledge record

Because Docify is dual-audience, the same rules should also exist as a knowledge record in Docify's own library so agents consuming Docify via the SDK get them without reading the repo:

| Field | Value |
|---|---|
| kind | `guardrail` / `policy` |
| id | `product-site-copy-policy` |
| title | Product-site copy is derived, then approved |
| body | condensed version of the block above |
| appliesTo | `product-site` surface |
