# Embed Magit like Memorix

> **Use case id:** `memorix-embeds-magit-sdk`
> **Goal:** Wrap @x12i/magit in a service façade so UIs call product HTTP only — never Magit tokens or store selectors.
> **Audiences:** developers, builders
> **Tags:** magit, sdk, memorix, catalog

## Reading path

1. **Embed Magit as an SDK** (developers) → chapters: `the-central-mental-model`, `why-magit`, `how-memorix-embeds`, `mode-a-and-b`, `channels-and-release-sets`, `hard-rules`, `map-for-other-sdks`
1. **Embed Magit as an SDK** (builders) → chapters: `the-central-mental-model`, `why-magit`, `what-studio-sees`, `channels-and-release-sets`, `hard-rules`, `ops-cutover`

## From: Embed Magit as an SDK — The central mental model

Magit is to Memorix metadata packages what npm is to JavaScript packages: **publish once, install many**. Discovery is by **secret selector**, not a public registry name.

```text
Operator secrets (service env only)
  MAGIT_TOKEN + MAGIT_PACKAGE_STORE_SELECTOR + MAGIT_PACKAGE_TYPE_ID
        ↓
  MagitPackService (memorix-service, server-only)
        ↓
  Product HTTP: /api/catalog · /api/metadata/packages/*
        ↓
  Studio / Jobs / Playground  (never Magit token or selector)
```

```mermaid
flowchart TB
  Env[Service env secrets] --> MPS[MagitPackService]
  MPS --> Magit["@x12i/magit typed store"]
  MPS --> HTTP[Memorix HTTP APIs]
  HTTP --> Studio[Studio]
  HTTP --> Jobs[Jobs]
```

UIs call **your** APIs. Magit stays an SDK dependency of the service process.

---

## From: Embed Magit as an SDK — Why Magit

Memorix needed a central place where a metadata package version is durable once packed and readable from every environment that holds the selector — without building a second registry.

Properties that must hold:

| Property | Meaning |
|----------|---------|
| Publish once | One pack makes the version durable centrally (`published: true`) |
| Install anywhere | Any env with the selector can list + fetch |
| One identity, many installs | Same selector + type across runtimes; org/install target differs |
| Separable access | Publisher vs consumer Authix grants on the store |

The store is addressed by `storeSelector` you must already hold. That is intentional: the catalog is invisible to anyone without the selector.

Memorix pins `@x12i/magit` (catalog pin **2.14.0** in current runbook) and uses catalog tenant/repo defaults `x12i` / `memorix`.

---

## From: Embed Magit as an SDK — How Memorix embeds

**Server façade:** `memorix-service/src/magit/magit-pack-service.ts` opens Magit with service env. Pack, list, fetch, channels, and release sets go through this class.

**HTTP surface (product, not Magit):**

- `GET /api/catalog[/:kind/:id[/releases]]`
- `GET /api/metadata/packages?source=packable|catalog|all`
- `GET /api/metadata/packages/capabilities` — Mode A/B flags **without secrets**
- `POST /api/metadata/packages/pack` · `diff` · channel promote / resolve / history
- Release sets: pack release, promote, install; `GET …/releases/by-id/:releaseId`

**Consumers:** Studio Packages, Jobs enrichment, and Playground use those routes only. They never import `@x12i/magit` and never receive `storeSelector` or Magit tokens in responses or diagnostics.

**Deployment vs catalog:** Installing a package into an org is a Memorix product action (fetch payload + install). Magit does not own org runtime state. Product restore = fetch + install — not a Magit “store restore.”

---

## From: Embed Magit as an SDK — Mode A and B

| Mode | Env | Behavior |
|------|-----|----------|
| **A — Typed store** | Both `MAGIT_PACKAGE_STORE_SELECTOR` and `MAGIT_PACKAGE_TYPE_ID` | Store-scoped pack/list/fetch; channels and release sets |
| **B — Flat** | Neither set | Flat FR-CPS path in one Magit package repo; **no** channels |
| **Invalid** | Only one of the two | **Fail closed** — config error |

Channels and release sets **always** require Mode A.

Optional publisher env overrides (`MAGIT_PACKAGE_PUBLISHER_ID`, app id) do not change Mode A/B gating. Diagnostics may report whether type id / store env are configured — **never** selector value or `storeId` in browser-facing payloads.

---

## From: Embed Magit as an SDK — Channels and release sets

These are **pointers on immutable versions** in the same Mode A store — not CI/CD pipelines and not Magit Authix “environments” on the store.

| | Package channel | Release set / release channel |
|--|-----------------|-------------------------------|
| Unit | One `(kind, id)` → version | Immutable list of `{kind,id,version}` members |
| Promote | Move channel pointer | `packRelease` then set release channel |
| Resolve | Version for that package | Full member list in one call |
| Rollback | Promote a previous version | Promote a previous `releaseId` from history |

Authix still has **repo environments** for tokens. A **store has no environments**. Studio labels (Dev / QA / Staging / Production) map to **channel names**, not four Magit catalogs.

Promote moves catalog pointers. Install into an org is a separate product step.

---

## From: Embed Magit as an SDK — Hard rules

1. **Never** put Magit token or `storeSelector` in Studio, browser, or diagnostics.
2. Do not invent parallel “ownership” ledgers as Magit security — use Authix store grants.
3. Do not soft-claim multi-store / central catalog health without store env configured.
4. **`published=false` must never be reported as central-catalog healthy.**
5. **`storeId` is pack/owner recovery material** — never bulk catalog inventory in UIs.
6. Consumer tokens: `"repos": { "repoIds": [] }` plus store read-only; empty `repoIds` is required.
7. Runtime `orgId` is not part of Magit package identity or selector.
8. Magit down → fail catalog/pack routes (e.g. 503); rest of the product can keep working.

---

## From: Embed Magit as an SDK — Map for other SDKs

To embed Magit the way Memorix does:

1. Depend on `@x12i/magit` in the **service** only.
2. Hold `MAGIT_TOKEN`, selector, and type id in **service secrets**.
3. Expose a thin product API: capabilities (booleans), pack, list, fetch, promote, resolve.
4. Keep UIs on that API; redaction tests for secrets in JSON/error paths.
5. Mode gate: both selector+type, or neither; half-config fails closed.
6. Mint owner → provision store → publisher/consumer roles per Magit Authix; consumer with empty `repoIds`.
7. Treat channels/release sets as Mode A catalog pointers; keep install/org lifecycle in your product.

See also: `documentation/magit-typed-store-runbook.md` in the Memorix monorepo and `.operational/global-catalog/memorix-after-magit/`.

## From: Embed Magit as an SDK — The central mental model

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

## From: Embed Magit as an SDK — Why Magit

Memorix needed publish-once / install-many for metadata packages without operating a custom registry. Magit provides:

- Typed global store addressed by secret selector
- Cross-environment identity (same selector + type; installs differ by org)
- Separable publisher vs consumer grants
- Channels and release sets on immutable versions (Mode A)

Catalog tenant/repo defaults for Memorix: `x12i` / `memorix`. Pin: `@x12i/magit@2.14.0` (runbook).

---

## From: Embed Magit as an SDK — What Studio sees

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

## From: Embed Magit as an SDK — Channels and release sets

| | Package channel | Release set |
|--|-----------------|-------------|
| What | One package → version pointer | Immutable `{kind,id,version}` list |
| Promote | Point channel at a version | Pack release, then point release channel |
| Rollback | Promote prior version | Promote prior `releaseId` from history |
| vs Authix envs | Unrelated | Unrelated |

Magit **repo** environments still matter for **tokens**. Stores have **no** environments — promotion is channel IO.

Promote ≠ install. Promoting updates the catalog pointer; installing applies a version into an org.

---

## From: Embed Magit as an SDK — Hard rules

1. Never put Magit token or `storeSelector` in Studio / browser / diagnostics.
2. Half-config (only selector or only type id) fails closed — fix env, do not soft-enable Mode A.
3. `published=false` is not a healthy central catalog.
4. Consumer grant: `repoIds: []` and store read-only; named repos re-open full repo access.
5. Owner token first (repo write, stores empty) to create the store; then publisher/consumer on `storeId`.
6. Selector only to `--out` files with mode `0600`; treat `storeId` as recovery material.
7. Product restore = fetch + install — not Magit store restore.
8. Do not invent parallel ownership ledgers outside Authix store grants.

---

## From: Embed Magit as an SDK — Ops cutover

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

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
