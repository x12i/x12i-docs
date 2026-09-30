# Product-site publishing (Cloudflare)

## Hostname model

| Surface | Example | Notes |
|---|---|---|
| Docs (existing) | `docs.memorix.x12i.com` | Current Docify Cloudflare publish |
| **Product site (new)** | `memorix.x12i.com` | No `docs.` prefix |

Config (authoritative):

```json
"publish": {
  "enabled": true,
  "provider": "cloudflare-pages",
  "projectName": "memorix-site",
  "baseDomain": "x12i.com",
  "subdomain": "memorix",
  "hostname": "memorix.x12i.com"
}
```

Validation:

- `hostname === `${subdomain}.${baseDomain}``
- `hostname` must not match `/^docs\./i`
- `projectName` is the Cloudflare Pages project (distinct from docs project)

## Reuse existing publisher

Extend `createDocifyPublisher` in `@x12i/docify-export` with a **target**:

```ts
createDocifyPublisher({
  target: "product-site",           // default remains "docs" / existing
  contentRoot,
  distDir: "dist/product-site",
  config: productSite.publish
})
```

Commands (mirror docs):

| Command | Behavior |
|---|---|
| `publish product-site connect` | Wrangler / API token auth (credentials outside repo) |
| `publish product-site whoami` | Show CF account |
| `publish product-site setup` | Create Pages project if missing; attach custom domain `{hostname}` |
| `publish product-site preflight` | Build exists, hostname rules, DNS checklist |
| `publish product-site deploy` | Upload `dist/product-site` to Pages production |

## Cloudflare setup steps (setup command)

1. Ensure Pages project `projectName` exists (create if not).
2. Deploy once to get a `*.pages.dev` preview URL.
3. Attach custom domain `hostname` on the project.
4. For DNS on `baseDomain` (zone in Cloudflare):
   - CNAME `subdomain` → `{projectName}.pages.dev` (or CF-managed)
5. SSL: full (strict) via Cloudflare.
6. Persist binding metadata in local non-committed config or CF only (same pattern as docs publish).

## DNS examples

```
# Product mini-site
memorix.x12i.com        CNAME   memorix-site.pages.dev

# Docs (unchanged)
docs.memorix.x12i.com   CNAME   memorix-docs.pages.dev
```

If the apex product brand site is separate from Docify, product-site subdomain can still be `app.memorix.com` etc. — authors set `baseDomain` + `subdomain` freely; Docify only enforces the no-`docs.` rule and hostname consistency.

## Optional feature flag

Publishing is **optional**:

- `publish.enabled: false` → build + serve only; deploy command errors with a clear message
- CI may run `build product-site` without credentials
- Docs publish and product-site publish are independent pipelines and credentials scopes

## Rollback

Same as docs: Cloudflare Pages deployment history; `wrangler pages deployment list/rollback` or dashboard. Docify does not invent a second rollback tool.

## Security

- API tokens never committed
- Deploy uploads only `dist/product-site` (no monorepo secrets)
- `preflight` refuses deploy if verify assets failed
