# Handle revision / stale conflicts

> **Use case id:** `revision-stale-conflicts`
> **Goal:** Patch with revision preconditions and recover when another writer won.
> **Audiences:** developers
> **Tags:** revisions, conflicts, http

## Reading path

1. **Runtime Data Client** (developers) → chapters: `10-patch-language`, `18-error-catalog-client-facing`
1. **Migration & Troubleshooting** (developers) → chapters: `4-failure-matrix-runtime-http`

## From: Runtime Data Client — 10. Patch language

Patches are structured operations with path rules — not free-form JSON Merge Patch against the whole envelope unless the contract says so.

### Typical operations

| Op | Use |
|---|---|
| `set` | Set a value at an allowed path |
| `unset` / remove | Clear an allowed path where supported |

### Path rules (client view)

- Prefer paths under `data`, and allowed `concept` / `_system` subsets per contract.
- Envelope fields (`format`, `recordId`, `objectType`, `contentType`, …) are immutable via patch.
- Discriminator values are immutable via patch/replace.
- Lifecycle modifications follow metadata rules — illegal transitions fail.
- Concept / data / system ownership is contract-defined; do not invent cross-bucket ownership.
- Conflicting ops in one request fail validation.
- Invalid or unsafe paths fail before mutation.
- Validation runs **after** patch application against V2 + profiles.

### Valid vs invalid (illustrative)

**Valid**

- Set `data.priority` on WI-100 snapshot.
- Unset an optional `data` field allowed by schema.
- Set `concept.title` when the profile allows title edits.

**Invalid**

- Set `revision` or `format`.
- Set discriminator in place.
- Set root `associatedEmployees` or any `associated*`.
- Patch Mongo `_id`.
- Invent `/../../` or injection-shaped paths.
- Conflicting `set` + `unset` on the same path in one request.

### After patch

Re-read if your client needs the server-normalized record (defaults, timestamps, omitted empty buckets). Do not assume the patch document equals the stored document byte-for-byte.

---

## From: Runtime Data Client — 18. Error catalog (client-facing)

For each error, clients should know: code, HTTP status, whether retryable, whether to refetch, whether the same body may be repeated.

| Situation | Typical status / code class | Client action |
|---|---|---|
| Invalid scope / singular `agentId` | `400` | Fix headers; do not retry unchanged |
| Unknown object/content type | `400` / validation | Rediscover metadata |
| Missing content | `404` / `READ_NOT_FOUND` | Create with `absent` or show empty UI |
| Directory identity conflict | conflict / validation | Stop — `recordId` already bound differently |
| Missing discriminator | validation | Supply required discriminator |
| Immutable discriminator | validation | Remove then add; do not patch |
| Duplicate add | conflict | Read existing content |
| Stale revision | `409` | Refetch, reconcile, retry with new revision |
| Absent-precondition conflict | conflict | Content already exists — switch to revision write |
| Immutable envelope | validation | Remove illegal paths from patch |
| Invalid lifecycle | validation | Follow allowed transitions |
| Validation failure | `400` | Fix body against schema/profile |
| Unsafe query / injection-shaped filter | `400` | Rewrite with allowlisted grammar |
| Cursor mismatch | `400` | Restart list from page 1 |
| Unsupported abstract pushdown | `400` | Narrow query or query concrete types |
| Abstract non-reversible / non-member | `400` | Fix abstract write inputs |
| Relationship query unbounded | `400` | Add bounds / change traversal |
| Unresolved target | readable state | Show gap; optional later retry |
| Missing canonical runtime port | platform | Misconfig — not a client retry loop |
| Artifact not found / wrong org | `404` | Fix org or artifact id |
| Pipeline partial failure | run status | Retry failed step/run op |
| Malformed Memory item | quarantine | Inspect quarantine; fix source mapping |
| Durable route `503` in `dev` without Mongo | `503` | Use `prod` + `MONGO_URI` or accept in-memory limits |

Studio and HTTP both surface these classes; decode the structured error body when present.

### Example — stale write

```text
PATCH wi-100 snapshots expectedRevision=3
→ 409 WRITE_STALE_REVISION (current is 4)
→ GET again → merge → PATCH expectedRevision=4
```

---

## From: Migration & Troubleshooting — 4. Failure matrix (runtime HTTP)

Use this as the first lookup when demos break.

### 409 — stale revision / conflict

| Likely cause | Fix |
|---|---|
| Concurrent edit; wrong `expectedRevision` | Re-GET content; merge; retry with current revision |
| Workflow PUT with stale revision | Same — Studio shows stale conflict UI |

```bash
# pattern
curl -s "${H[@]}" "$SERVICE/api/data/content?objectType=work-items&contentType=workflow&id=wi-100"
# note revision → PUT /api/workflow with expectedRevision
```

### 405 — relationship link mutation

| Likely cause | Fix |
|---|---|
| Ad-hoc PUT/DELETE on links | Use `/api/relationships` verify / rebuild / discover |
| Host treating links like ordinary documents | Relationship engine only |

### 503 — durable routes unavailable

| Likely cause | Fix |
|---|---|
| Prod/durable mode without Mongo | Set `MEMORIX_SERVICE_MODE=prod` + `MONGO_URI` |
| Service down | Check `/health`; restart `dev-stack` |
| Port already in use / AirPlay conflict | Avoid **5000/7000**; stay in zone **5100–5119**; see `@x12i/ports-manager` `port-map.json` avoid list (`npx x12i-ports avoid`) |

### Unresolved relationships

| Likely cause | Fix |
|---|---|
| Target subject/content missing | Write targets first; or rebuild definition after targets exist |
| Wrong definition / candidate set | Discover/rebuild for the definition id |
| Expansion shows `targetStatus: "unresolved"` | **Expected** calculated signal — do not invent fake targets |

### Abstract write error

| Likely cause | Fix |
|---|---|
| Treating abstract type as a write collection | Write concrete object types |
| Non-reversible abstract property | Adjust bindings / use concrete path |
| Multi-target ambiguity | Disambiguate concrete type / id |

### Intelligence “did nothing”

| Likely cause | Fix |
|---|---|
| Expecting auto-install | Explicit `/api/metadata/install` or Studio install |
| Insufficient evidence | Gather fixtures; do not force install |
| Wrong org/agent | Fresh `sandbox*` + `opx` |

### Discriminator failures

| Likely cause | Fix |
|---|---|
| Missing `data.analysisType` (etc.) when required | Supply value or profile default |
| Changing immutable discriminator in place | remove old instance + add new |

### Scope / headers

| Symptom | Fix |
|---|---|
| 400 on `agentId` | Use plural `x-memorix-agent-ids` |
| Empty / wrong types | Install pack; fix agent set |
| Wrong tenant data | Fix `x-memorix-org-id` |

### Memory / pipelines

| Symptom | Fix |
|---|---|
| Secret rejected | Pass `credentialRef` only |
| Raw present, no snapshots | Check pipeline runs & artifacts |
| Quarantine growing | Inspect mapping / provider shape |

### Stack / networking

| Symptom | Fix |
|---|---|
| Studio loads, API fails | Service `:5100/health`; proxy target |
| Port in use | Change `MEMORIX_*_PORT` (even=API, odd=UI) |

---

## Also see

- **Format for Dummies** (`01-format-for-dummies`) — Mental model of the record envelope — OT/CT, composition, discriminators, and what is not stored on the record.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
