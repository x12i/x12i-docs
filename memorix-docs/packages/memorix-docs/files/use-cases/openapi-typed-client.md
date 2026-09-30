# Orient on OpenAPI / typed clients

> **Use case id:** `openapi-typed-client`
> **Goal:** Find OpenAPI generation workflow and keep clients aligned with the service.
> **Audiences:** developers
> **Tags:** openapi, client

## Reading path

1. **Workflow & Studio** (developers) → chapters: `8-relation-to-data-plane-and-openapi`, `12-openapi-generation-workflow`
1. **Platform Overview** (developers) → chapters: `4-api-families`

## From: Workflow & Studio — 8. Relation to data plane and OpenAPI

| Need | Prefer |
|---|---|
| Generic content CRUD / list / compose | `/api/data/*` |
| Operator workflow edit | `/api/workflow` |
| Metadata design | `/api/metadata/*` |
| Runs / attempts | `/api/pipelines/*` |
| Contract discovery | `GET /api/openapi.json` |

Workflow writes still obey V2 validation, directory identity, and revision preconditions. The dedicated route does not create a side channel around the data plane — it is a **narrow façade** for a common operator content type.

---

## From: Workflow & Studio — 12. OpenAPI generation workflow

1. Run service locally (`dev-stack` or `memorix-service` alone).
2. Fetch `GET /api/openapi.json`.
3. Generate TypeScript (or other) clients with your org’s generator.
4. Prefer generated `workflowGet` / `workflowPut` operationIds over hand-rolled paths.
5. Regenerate when service OpenAPI changes — do not forever-pin a stale client against Studio.

Smoke after regenerate:

```bash
curl -s "$SERVICE/api/openapi.json" | jq '.paths["/api/workflow"] | keys'
```

Expect `get` and `put`. Treat other workflow-adjacent needs (list by assignee, bulk assign) as **product features on top of** sibling content — not as a reason to invent a second store.

---

## From: Platform Overview — 4. API families

Base: running `memorix-service`. OpenAPI: `GET /api/openapi.json`.

| Prefix | Purpose |
|---|---|
| `/api/metadata` | Agents, types, abstracts, install/publish, optional pack versions, effective resolution |
| `/api/data` | Content get/list/compose, abstract get/list/patch, writes |
| `/api/relationships` | Verify/rebuild/query (no ad-hoc link PUT/DELETE) |
| `/api/memory` | Pulls, cursors, quarantine (`credentialRef` only for secrets) |
| `/api/pipelines` | Definitions, runs, retries, artifacts |
| `/api/intelligence` | Profiles and proposals (never auto-installs) |
| `/api/workflow` | Workflow sibling content + assignments |
| `/api/operations` | Operational health / ops helpers |

### Writes

Require scope + revision precondition (`absent` or exact `revision`). Stale revision → conflict (`409`).

### Prefer HTTP over libraries

Remote hosts should call **service HTTP**. Install `@x12i/memorix-data` / relationships / pipeline only inside the same trusted process boundary as the platform. Never write domain records with raw Mongo drivers.

Deep dive: [Runtime Data Client](../../02-runtime-data-client/developers/BOOK.md) · [Data Access Patterns](../../04-data-access-patterns/developers/BOOK.md).

---

## Also see

- **Runtime Data Client** (`02-runtime-data-client`) — Connection, scope, exact reads, writes, compose, abstracts, and client anti-patterns through Memorix Service / OpenAPI.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
