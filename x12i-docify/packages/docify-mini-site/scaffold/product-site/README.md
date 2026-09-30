# Product site content (scaffold)

Author **business-value** content for a Docify product mini-site.

**Placeholder copy cannot be published.** Scaffold records ship with `copyStatus: placeholder`. Populate via derive, then have the owner approve.

## Layout

```
data/product-site.json     brand, nav, optional Cloudflare publish
content/pages/             routes composed from sections
content/features/          capability records (cards + bodies)
content/stories/           positioning narratives
content/values/            pillars / guarantees
content/faq/               FAQ groups
content/guides/            guide cards
content/commands/          optional command catalog
content/*/.versions/       automatic backups before overwrite
```

## Rules

1. No product-specific HTML or CSS here — only MD + JSON.
2. Reference features/stories/values from pages via `*Refs`.
3. `publish.hostname` must be `{subdomain}.{baseDomain}` and must **not** start with `docs.`.
4. Docs stay on `docs.{product}.{domain}`; this site is the value surface.
5. Marketing copy is derived from the product's own docs — never invented.

## Commands

```bash
docify product-site derive .
docify product-site review .
# Agent shows drafts to the owner; asks approve / edit / replace
docify product-site approve . --all --by <owner>
docify product-site drift .
docify validate product-site .
docify build product-site .
docify publish product-site preflight   # fails unless all copy is approved
```

See `../../docs/CONTENT-MODEL.md`, `../../docs/COPY-AUTHORING.md`, and `../../docs/FR-SPEC-ADDENDUM-01-COPY.md`.
