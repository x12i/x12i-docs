---
id: derive-approve-product-site-copy
type: guide
title: Derive and approve product-site copy
summary: Draft marketing copy from docs, review gaps, and get owner approval before publish.
why: Only approved projections of docs truth may ship on the product mini-site.
audiences: [developers, builders]
confirmationRequired: true
invariants:
  - Do not invent capabilities, numbers, SLAs, customers, quotes, or logos
  - Do not mark copy approved without explicit owner confirmation
conceptIds: [product-site-copy-policy]
exampleIds: [product-site-copy-status]
related: [product-site-copy-policy, explicit-authoring]
verification:
  - copyStatus is approved on records that will publish
  - Publish preflight passes without inventing content
---

# Derive and approve product-site copy

## How to

Draft marketing copy from the product docs library, show the owner, then approve only after confirmation.

## Use this when

- Populating or refreshing a product mini-site
- Docs changed and `docify product-site drift` reports stale copy

## Do not use this when

- You need to invent marketing claims without a docs source (stop and ask)

## Steps

1. **Derive** — `docify product-site derive .` — Draft records with provenance
2. **Review** — `docify product-site review .` — List gaps and unapproved copy
3. **Show the owner** — Present the draft; ask approve / edit / replace
4. **Approve** — `docify product-site approve . --all --by <owner>` only after explicit confirmation

## Verification

- `copyStatus` is `approved` on records that will publish
- Publish preflight passes without inventing content

## Recovery

- Use backups under `content/<kind>/.versions/` if an overwrite was wrong
- Re-derive after fixing docs sources for gap fields

## What is

- `product-site-copy-policy`
