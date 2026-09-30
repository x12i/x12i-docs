# Embed Magit as an SDK — builders

**Audience:** Platform operators provisioning Magit typed stores and wiring Memorix (or similar) safely.  
**Twin:** [Developers version](../developers/BOOK.md)  
**Reference product:** Memorix Service + Studio Packages.  
**Site:** [https://sdk-usecase.magit.x12i.com](https://sdk-usecase.magit.x12i.com)  
**Sources:** Magit typed-store runbook and Memorix post-Magit catalog ops docs.

---

## The central mental model

One Magit **typed global store** holds package versions. Dev / QA / Staging / Production in Studio are **channel pointers** on that store — not four Magit catalogs and not Magit Authix environments on the store.

```text
Mint owner token (repo memorix, stores empty)
  → provision createGlobalStore → selector file (0600)
  → install MAGIT_PACKAGE_STORE_SELECTOR + MAGIT_PACKAGE_TYPE_ID on service
  → mint publisher / consumer against storeId
  → Studio uses Memorix HTTP only (capabilities, pack, promote, install)
```

Secrets stay in the service environment. Studio never prompts for a store selector or Magit token.

---

## Why Magit

Memorix needed publish-once / install-many for metadata packages without operating a custom registry. Magit provides:

- Typed global store addressed by secret selector
- Cross-environment identity (same selector + type; installs differ by org)
- Separable publisher vs consumer grants
- Channels and release sets on immutable versions (Mode A)

Catalog tenant/repo defaults for Memorix: `x12i` / `memorix`. Pin: `@x12i/magit@2.14.0` (runbook).

---

## What Studio sees

| Surface | Behavior |
|---------|----------|
| Packages / catalog | Product HTTP (`/api/catalog`, `/api/metadata/packages…`) |
| Capabilities | Mode A/B flags — **no secrets** |
| Channels | Named pointers (e.g. Dev → Production) — Mode A only |
| Release sets | Immutable multi-package sets + channel promote |
| Install | Org picked at install time; fetch payload + product install |
| System packs | Bundled disk packs (e.g. OpX) — not Magit release sets |

**Never in Studio:** Magit token, `storeSelector`, raw `storeId` inventory, Magit Authix login.

If Magit is down, catalog/pack routes fail; other Studio surfaces can continue.

---

## Channels and release sets

| | Package channel | Release set |
|--|-----------------|-------------|
| What | One package → version pointer | Immutable `{kind,id,version}` list |
| Promote | Point channel at a version | Pack release, then point release channel |
| Rollback | Promote prior version | Promote prior `releaseId` from history |
| vs Authix envs | Unrelated | Unrelated |

Magit **repo** environments still matter for **tokens**. Stores have **no** environments — promotion is channel IO.

Promote ≠ install. Promoting updates the catalog pointer; installing applies a version into an org.

---

## Hard rules

1. Never put Magit token or `storeSelector` in Studio / browser / diagnostics.
2. Half-config (only selector or only type id) fails closed — fix env, do not soft-enable Mode A.
3. `published=false` is not a healthy central catalog.
4. Consumer grant: `repoIds: []` and store read-only; named repos re-open full repo access.
5. Owner token first (repo write, stores empty) to create the store; then publisher/consumer on `storeId`.
6. Selector only to `--out` files with mode `0600`; treat `storeId` as recovery material.
7. Product restore = fetch + install — not Magit store restore.
8. Do not invent parallel ownership ledgers outside Authix store grants.

---

## Ops cutover

High-level Memorix path (details in `documentation/magit-typed-store-runbook.md`):

1. Sign in on magit.x12i.com; mint **owner** (repo `memorix`, Package stores empty).
2. Set `MAGIT_STORAGE_URL`, `MAGIT_TOKEN`, `MAGIT_CATALOG_TENANT`/`REPO` on the service.
3. Decide **allowedKinds** once (write-once). Memorix default: `agent,connector,service,agent-bundle`.
4. Provision: `memorix-service` `catalog:provision` (or `scripts/magit-provision-package-store.mjs`) with `--out` for the selector.
5. Install both `MAGIT_PACKAGE_STORE_SELECTOR` and `MAGIT_PACKAGE_TYPE_ID` into service secrets.
6. Smoke (`magit:cross-env-smoke` / catalog smoke scripts); mint publisher and consumer against `storeId`.
7. Point day-to-day `MAGIT_TOKEN` at publisher (or owner for admin). Restart service so Mode A capabilities flip on.

CLI helpers in-tree: `catalog-store provision|verify|recover|list`, backfill, recover-selector, hermetic/hosted CI workflows.

Old demo-repo selectors do **not** apply to repo `memorix` — re-provision on the dedicated catalog repo.
