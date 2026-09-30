# Compose a subject for a UI view

> **Use case id:** `compose-for-ui`
> **Goal:** Use explicit composition instead of N+1 gets for a subject screen.
> **Audiences:** developers
> **Tags:** compose, ui, http

## Reading path

1. **Runtime Data Client** (developers) → chapters: `6-explicit-composition`
1. **Data Access Patterns** (developers) → chapters: `6-composition-versus-multiple-gets`

## From: Runtime Data Client — 6. Explicit composition

Composition is **requested**. Same `recordId`, multiple content types/instances.

### Shape rules

- Response uses **arrays per content type** (even singleton types appear as arrays in compose).
- Siblings are **not** flattened into one mega-document.
- Clients may select which content types to include.
- Workflow / context / analysis / decisions appear only when selected.
- Composition carries **no** relationship definitions — neighbors stay relationship APIs.

### OpX examples

| Request | Result idea |
|---|---|
| Compose `wi-100` with `snapshots` + `workflow` | One snapshot array entry + workflow array entry |
| Include two analyses | `analysis: [capacity, delivery-risk]` (names illustrative) |
| Include three decisions | Arrays under decisions; independent revisions |
| Optional sibling missing | Empty array or omitted per contract — not a fake null record |

```text
composeSubject(wi-100)
 snapshots[] revision N
 workflow[] revision M
 analysis[] each own revision
 decisions[] each own revision
```

```bash
curl -sS -X POST \
 -H "content-type: application/json" \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 -d '{"recordId":"wi-100","explicit":true,"contentTypes":["snapshots","workflow","analysis","decisions"]}' \
 "$BASE/api/data/compose"
```

OpenAPI operation: `dataCompose`. `explicit: true` is required. Response keeps **arrays per content type**; missing siblings are empty/omitted arrays (plus warnings when the contract exposes them) — not invented singleton objects.

### May / must-not

- **You may** compose for a dossier / Studio Explore-style view.
- **You must not** invent a single “subject revision” by taking `max(sibling revisions)`.
- **You must not** flatten arrays into one object keyed only by content type when multiple discriminators exist.
- **You must not** call compose as `GET` with query params — the service accepts **`POST /api/data/compose`** only.

---

## From: Data Access Patterns — 6. Composition versus multiple gets

**Preferred:** request explicit composition when the client needs several sibling content types for one subject (snapshot + workflow + decisions for `wi-100`).

**Acceptable:** separate exact reads when only one or two independently refreshed siblings are needed (e.g. poll workflow alone).

**Avoid:**

- Fetching every registered sibling automatically
- Flattening siblings into the snapshot payload
- Treating analysis/workflow as relationships
- Caching composition as a new authoritative stored record

Composition is **virtual**. Sibling instances keep independent revisions. Payload size and freshness trade off: compose once for a dossier screen; refresh one sibling when only that pane changed.

```text
Subject wi-100
 ├─ snapshots (revision N)
 ├─ workflow (revision M)
 ├─ decisions[] (per-instance revisions)
 └─ analysis[] (per-instance revisions)
```

**Best:** compose API / `composeSubject`. 
**Acceptable:** multiple gets of **references / envelopes**, assembled in the client without copying neighbor `.data` into the source. 
**Forbidden:** embed copied neighbor payloads (`associated*` revival).

---

## Also see

- **Format for Dummies** (`01-format-for-dummies`) — Mental model of the record envelope — OT/CT, composition, discriminators, and what is not stored on the record.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
