# Embed Magit as an SDK — developers

**Audience:** Engineers wrapping `@x12i/magit` behind a product HTTP façade.  
**Twin:** [Builders version](../builders/BOOK.md)  
**Reference product:** Memorix Service (`MagitPackService`) + Studio / Jobs HTTP clients.  
**Site:** [https://sdk-usecase.magit.x12i.com](https://sdk-usecase.magit.x12i.com)  
**Sources:** Memorix operational catalog docs and Magit typed-store runbook — no invented product claims.

---

## The central mental model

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

## Why Magit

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

## How Memorix embeds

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

## Mode A and B

| Mode | Env | Behavior |
|------|-----|----------|
| **A — Typed store** | Both `MAGIT_PACKAGE_STORE_SELECTOR` and `MAGIT_PACKAGE_TYPE_ID` | Store-scoped pack/list/fetch; channels and release sets |
| **B — Flat** | Neither set | Flat FR-CPS path in one Magit package repo; **no** channels |
| **Invalid** | Only one of the two | **Fail closed** — config error |

Channels and release sets **always** require Mode A.

Optional publisher env overrides (`MAGIT_PACKAGE_PUBLISHER_ID`, app id) do not change Mode A/B gating. Diagnostics may report whether type id / store env are configured — **never** selector value or `storeId` in browser-facing payloads.

---

## Channels and release sets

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

## Hard rules

1. **Never** put Magit token or `storeSelector` in Studio, browser, or diagnostics.
2. Do not invent parallel “ownership” ledgers as Magit security — use Authix store grants.
3. Do not soft-claim multi-store / central catalog health without store env configured.
4. **`published=false` must never be reported as central-catalog healthy.**
5. **`storeId` is pack/owner recovery material** — never bulk catalog inventory in UIs.
6. Consumer tokens: `"repos": { "repoIds": [] }` plus store read-only; empty `repoIds` is required.
7. Runtime `orgId` is not part of Magit package identity or selector.
8. Magit down → fail catalog/pack routes (e.g. 503); rest of the product can keep working.

---

## Map for other SDKs

To embed Magit the way Memorix does:

1. Depend on `@x12i/magit` in the **service** only.
2. Hold `MAGIT_TOKEN`, selector, and type id in **service secrets**.
3. Expose a thin product API: capabilities (booleans), pack, list, fetch, promote, resolve.
4. Keep UIs on that API; redaction tests for secrets in JSON/error paths.
5. Mode gate: both selector+type, or neither; half-config fails closed.
6. Mint owner → provision store → publisher/consumer roles per Magit Authix; consumer with empty `repoIds`.
7. Treat channels/release sets as Mode A catalog pointers; keep install/org lifecycle in your product.

See also: `documentation/magit-typed-store-runbook.md` in the Memorix monorepo and `.operational/global-catalog/memorix-after-magit/`.
