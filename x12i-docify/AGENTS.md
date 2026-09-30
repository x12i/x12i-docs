# Agent instructions — Docify repo

## Product-site copy

Docify product mini-sites (`{product}.{domain}`) carry marketing copy. Copy is **derived from the product's own docs**, then approved by the owner. Nobody hand-writes it into the platform.

**Do**
- Populate a mini-site with: `docify product-site derive .` → `docify product-site review .` → show the owner the draft → ask approve / edit / replace → only then `docify product-site approve . --by <owner>`
- Derive only from that product's knowledge records, books, README, CLI help, and package metadata.
- Emit a `gap` when a required field has no source, and report it to the owner.
- Keep `copyStatus` accurate: `placeholder` → `derived` → `approved`.
- Record `source` provenance on every derived record.
- When updating existing non-placeholder copy, Docify writes a backup under `content/<kind>/.versions/` — use it to undo if needed.
- Run `docify product-site drift .` after docs changes and report stale copy.
- Create the marketing site if missing (`docify scaffold product-site` then `derive`).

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

**When asked "who should write the copy?"** — Docify derives the draft; the product owner (or their agent after explicit confirmation) approves. Follow `packages/docify-mini-site/docs/COPY-AUTHORING.md`.
