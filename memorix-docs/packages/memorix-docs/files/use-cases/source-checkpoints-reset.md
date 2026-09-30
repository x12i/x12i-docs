# Inspect and reset source checkpoints

> **Use case id:** `source-checkpoints-reset`
> **Goal:** See per-route pull positions in Studio, reset a checkpoint, and confirm the next pull starts from the beginning.
> **Audiences:** developers, builders
> **Tags:** memory, checkpoints, studio

## Reading path

1. **Relationships & Memory** (developers) → chapters: `2-memory-exact-source-landing`

## From: Relationships & Memory — 2. Memory — exact source landing

**Package:** `@x12i/memorix-memory` 
**HTTP:** `/api/memory`

Memory is a **collector**, not a promoter. It pulls from declared sources and lands **exact** provider payloads as `<objectType>-raw` through `@x12i/memorix-data`.

### Knowledge vs context

| Mode | Retention | Landing | Typical use |
|---|---|---|---|
| `knowledge` | Persistent; content-hash dedup | `<objectType>-raw` | Employees, work-items, playbooks from opx-source |
| `context` | Work-scoped TTL / discard | `<objectType>-raw` | Short-lived work-item context pulls |

Both modes land **raw**. Promotion to snapshots (or other subject content) is a **pipeline** concern, not Memory.

### Boundaries (non-goals)

Memory:

- Is **read-only** toward sources (connectors do not mutate the provider).
- Accepts secrets via **`credentialRef` only** — never raw secrets in request bodies.
- **Stops at raw handoff** — no promote, no analysis, no relationship discovery inside Memory.
- Writes operational ledgers in `{orgId}_operational`:
 - `memory-pull-runs`
 - `memory-pull-cursors` (source checkpoints)
 - `memory-quarantine`

### Source checkpoints

For every **organization × source × object type × route**, Memorix stores the position reached in the external source during the last successful pull.

| Method | When |
|--------|------|
| `cursor` | Provider-issued continue token |
| `watermark` | Last timestamp / version / sequence / ID |
| `fullScanHash` | No incremental API — re-read all; content-hash dedup |

Rules:

- Declared on the route (`checkpoint.method`); runtime state is per-org.
- Advance only after corresponding raw is stored successfully.
- After failure, resume from the last committed checkpoint.
- Manual and scheduled pulls share the same checkpoint.
- Reset clears the position — the next pull starts from the beginning.
- Studio Operate → **Memory pulls** shows knowledge routes, checkpoints (plus separate **context** checkpoint rows keyed by workRef), manual/automatic pulls, history, and quarantine (`Saved` / `Fingerprints saved` / `Not established`).
- Automatic pulls use an org-scoped Memory schedule (interval minutes/hours/days) that runs the collector only — not a pipeline.

HTTP (narrow API for Studio + called services):

| Method | Path |
|--------|------|
| GET | `/api/memory/sources/{sourceId}/connection` |
| GET | `/api/memory/sources/{sourceId}/checkpoints` |
| PUT | `/api/memory/sources/{sourceId}/checkpoints` |
| POST | `/api/memory/sources/{sourceId}/checkpoints/reset` |
| POST | `/api/memory/sources/{sourceId}/commit-page` |

`POST /api/memory/pull` is **operator-only** (rejected when an invocation grant is present).

SDK: `@x12i/memorix-sdk/client` → `client.checkpoints.*`, `client.memory.commitPage`, `client.memory.getConnection`. `@x12i/memorix-client` remains the HTTP foundation underneath. Standalone `checkpoints.put` is administrative — not proof that raw landed.

```mermaid
flowchart LR
 Src[opx-source] -->|credentialRef| Pull[Memory pull]
 Pull --> Raw["*-raw via memorix-data"]
 Pull --> Ledger[operational ledgers]
 Raw --> Pipeline[Pipelines consume]
```

### Source declaration (opx pack)

Conceptual source shape:

```json
{
 "id": "opx-source",
 "name": "Ops fixture source",
 "kind": "rest",
 "defaultBaseUrl": "http://127.0.0.1:5102",
 "credentialRef": "opx-source-local",
 "endpoints": [
 "/employees",
 "/contractors",
 "/work-items",
 "/activity-events",
 "/playbooks",
 "/work-items/:id/context"
 ]
}
```

Studio Design / Operate surfaces sources and pulls:

![Sources / Memory](../screenshots/03-sources-memory.png)

### credentialRef

| Do | Do not |
|---|---|
| Reference a configured credential id (`opx-source-local`) | Paste API keys into pull bodies |
| Rotate credentials in the secret store | Embed secrets in metadata packs checked into git |
| Fail closed when the ref is missing | Fall back to “temporary plaintext for debugging” in shared orgs |

### Raw landing example

After a knowledge pull for employees, expect content addressed roughly as:

```text
objectType: employees
contentType: raw
recordId: <stable subject id from source mapping, e.g. alex’s id>
data: { …exact provider payload fields per mapping… }
```

The **exact** bytes (or canonical structured raw) matter later for provenance (`docHash` in KnowX) and for proving what arrived.

### Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Pull rejected for secrets | Raw secret in body | Use `credentialRef` only |
| Quarantine entries | Mapping / identity failure on land | Fix source mapping; retry pull |
| No `*-raw` after “success” | Wrong org/agent scope | Confirm `sandbox*` + `opx` |
| Expecting snapshots from Memory | Misunderstood boundary | Run the promote pipeline |

### Tutorial-shaped flow

See [documentation/tutorials/04-memory-and-pipeline.md](../../../documentation/tutorials/04-memory-and-pipeline.md):

```text
Source → /api/memory → *-raw → /api/pipelines → snapshots → /api/data
```

---

## Also see

- **Building Services** (`07-services`) — When to build a service, handlers, pipeline invoke, and core-service / ports-manager / api-live-view.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
