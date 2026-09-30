# Magit SDK use-case operator checklist

Public Docify surface where **Memorix is the reference Magit SDK embedding**.

- **Product mini-site:** https://sdk-usecase.magit.x12i.com
- **Knowledge package:** `@x12i/magit-sdk-usecase-docs`
- **Use-case id:** `memorix-embeds-magit-sdk`

This is not Magit product docs and not Memorix marketing.

## Local preview

```bash
cd magit-sdk-usecase
npm run build:platform
DOCIFY_PDF=0 npm run build:bundle
npm run docs:serve
npm run product-site:derive
npm run product-site:review
npm run product-site:approve    # owner stamp only
npm run build:product-site
npm run product-site
```

Marketing copy is derived from books/site-pages — never invented. Publish rejects placeholder / unapproved copy.

## Content truth

- `.operational/2026-08-10-magit-central-catalog-gap-analysis.md`
- `.operational/global-catalog/memorix-after-magit/`
- `documentation/magit-typed-store-runbook.md`
- `memorix-service` Magit façade

## Knowledge SDK

```bash
npm i -D @x12i/magit-sdk-usecase-docs
npx magit-sdk-usecase-docs use-case memorix-embeds-magit-sdk
```
