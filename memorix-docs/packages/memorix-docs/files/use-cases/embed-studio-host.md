# Embed Studio in a host app

> **Use case id:** `embed-studio-host`
> **Goal:** Map scope bar to HTTP headers and embed the sole product UI correctly.
> **Audiences:** developers
> **Tags:** studio, embedding

## Reading path

1. **Workflow & Studio** (developers) → chapters: `1-studio-constraint-service-only-ui`, `3-scope-bar-http-headers`, `7-embedding-guidance-for-host-apps`

## From: Workflow & Studio — 1. Studio constraint (service-only UI)

`@x12i/memorix-studio` is the **sole Memorix product UI**. It talks **only** to `@x12i/memorix-service` via proxied `/api` and `/health`.

Rules:

1. Do **not** point custom UIs at package internals (`memorix-data`, Mongo drivers, metadata JSON on disk).
2. Do **not** embed Studio as a shell around direct database access.
3. Do **not** invent a parallel “admin console” that mutates domain collections.
4. Host apps that need Memorix capabilities call the **same OpenAPI surface** Studio uses.

### Local run

Prefer the monorepo stack:

```bash
node scripts/dev-stack.mjs
# starts opx-source + service + studio + stack-status; opens /_live tabs
```

Or local pair:

```bash
# terminal 1 — service (default :5100)
cd memorix-service && MEMORIX_SERVICE_MODE=dev npm run dev

# terminal 2 — studio (default :5101, proxies to service)
cd memorix-studio && npm run dev
```

| Surface | Default |
|---|---|
| Studio | http://127.0.0.1:5101 (`MEMORIX_STUDIO_PORT` / `VITE_DEV_PORT`, odd = UI) |
| Service | http://127.0.0.1:5100 (`MEMORIX_SERVICE_PORT`, even = API) |
| Service live view | http://127.0.0.1:5100/_live |
| Stack status | http://127.0.0.1:5103/ |
| Ops-source | http://127.0.0.1:5102/ (`OPX_SOURCE_PORT`) |
| Proxy target | `MEMORIX_SERVICE_PROXY_TARGET` or derived from service port |

Zone map: `@x12i/ports-manager` (Memorix **5100–5119**). HTTP compliance: `@x12i/core-service`. Studio binds an **odd** UI port and proxies API via `MEMORIX_SERVICE_PROXY_TARGET` (or derived service port) — it must not bind an even API port. Open for debug: Studio Explore/Operate, service `/_live` (`:5100/_live`), stack hub (`:5103`). Authoring a worker process: [Building Services — HTTP compliance](../../07-services/developers/BOOK.md#http-process-compliance-local-services).

Acceptance workspace: isolated `sandbox*` + `agentIds: ["opx"]` in the scope bar (builders twin shows the screenshot).

### I/O Matrices (custom metadata kind)

Design → Work → **I/O Matrices** embeds `@x12i/io-matrix-view` for object–property step I/O authoring.

| Concern | Detail |
|---|---|
| Kind id | `x12i.io-matrices` (namespaced custom kind — not a built-in declarative kind) |
| Storage | `pack.kindDeclarations[]` + `pack.extensions["x12i.io-matrices"][]` |
| List | `GET /api/metadata/kinds/x12i.io-matrices` |
| Write path | Studio only: load pack → upsert entry → `POST /api/metadata/validate` → `POST /api/metadata/install` |
| Document | Entry field `document` is a full `@x12i/io-matrix-schema` `IoMatrixDocument`; deep-validate with `parseDocument` before install |
| Built-in view Memorix client | **Do not use** until IOMV-FR-001/002 (`.operational/2026-08-10-io-matrix-integration-FRs.md`); Studio leaves the `memorix` prop unset |

Entry example:

```json
{
  "id": "finding-triage",
  "name": "Finding triage I/O",
  "pipelineId": "opx-analysis",
  "document": { "formatVersion": "1.2.0", "matrix": { "objectTypes": [], "steps": [] } }
}
```

### Why this boundary exists

- One auth / scope / revision model for humans and machines.
- One OpenAPI contract (`GET /api/openapi.json`) for generated clients.
- No accidental Mongo-shaped writes that bypass directory, G4 relationships, or abstract rules.

---

## From: Workflow & Studio — 3. Scope bar ≡ HTTP headers

Studio’s scope bar is not decoration. It is the same tenant boundary every API call must send.

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

| Rule | Detail |
|---|---|
| Org | Fresh `sandbox*` for acceptance — never live customer orgs |
| Agents | Plural header only; comma-separated when multiple |
| Singular `agentId` | Rejected with **400** |
| Effective metadata | Resolved for the supplied `agentIds[]` after install |

```bash
ORG=sandboxdemo01
H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")

curl -s "${H[@]}" "$SERVICE/api/metadata/effective" | head
curl -s "${H[@]}" "$SERVICE/health"
```

If Studio “looks empty,” check scope first — then whether the opx pack is installed for that agent set.

---

## From: Workflow & Studio — 7. Embedding guidance for host apps

When you build a host that embeds Memorix operator flows (or a thin custom panel beside Studio):

### Do

1. **Generate types** from `GET /api/openapi.json` — do not hand-roll divergent envelopes.
2. **Mirror Studio scope** — same org + `agentIds` headers on every call; surface them in your chrome the way Studio’s scope bar does.
3. **Mirror Studio IA** — Design / Operate / Explore (or a documented subset). Do not mix “edit metadata” and “edit subject workflow” into one undifferentiated screen without labels.
4. **Prefer operator widgets** — tables, forms, status chips, confirm dialogs. Hide raw JSON behind “Technical details.”
5. **Reuse workflow + data + relationships routes** — composition for subject views; `/api/workflow` for review assignment; relationship query for navigation.
6. **Respect revisions** — never “last write wins” without showing conflict.

### Don’t

| Anti-pattern | Why it fails |
|---|---|
| Point UI at Mongo / package internals | Bypasses directory, G4, abstracts, ledgers |
| Primary UI = raw JSON editor | Operators cannot review safely |
| Invent a second workflow store | Diverges from composition / KnowX review |
| Hard-code `fieldstone` / `neo` orgs | Violates isolation hard rules |
| Singular `agentId` header | Rejected |
| Auto-install intelligence proposals from a host button labeled “Apply” without confirm | Violates explicit metadata install |

### Minimal host sketch

```ts
const headers = {
 "x-memorix-org-id": orgId, // sandbox…
 "x-memorix-agent-ids": agentIds.join(","), // ["opx"]
 "content-type": "application/json",
};

async function getWorkflow(id: string) {
 const res = await fetch(`${serviceBase}/api/workflow?id=${encodeURIComponent(id)}`, {
 headers,
 });
 if (!res.ok) throw new Error(`workflowGet ${res.status}`);
 return res.json();
}

async function putWorkflow(body: {
 id: string;
 expectedRevision: string;
 record: MemorixRecordV2;
}) {
 const res = await fetch(`${serviceBase}/api/workflow`, {
 method: "PUT",
 headers,
 body: JSON.stringify(body),
 });
 if (res.status === 409) {
 // surface conflict UI — re-fetch and retry
 }
 if (!res.ok) throw new Error(`workflowPut ${res.status}`);
 return res.json();
}
```

For KnowX human review, sequence:

1. `GET` assertion composition (knowx + workflow + confirmations).
2. Operator decides accept/reject in UI (not by editing provenance JSON).
3. Write confirmations sibling + revision-safe patch on knowx epistemic state (book `12`).
4. Optionally update workflow `state` via `PUT /api/workflow`.

---

## Also see

- **Platform Overview** (`00-platform-overview`) — Surfaces, packages, hard rules, and where to start — developers and builders twins.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
