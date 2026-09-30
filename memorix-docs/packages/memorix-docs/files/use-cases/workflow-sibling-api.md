# Work with workflow sibling content via API

> **Use case id:** `workflow-sibling-api`
> **Goal:** Treat workflow as sibling content under /api/workflow, not a separate product.
> **Audiences:** developers
> **Tags:** workflow, http

## Reading path

1. **Workflow & Studio** (developers) → chapters: `4-workflow-is-sibling-content`, `5-workflow-http-api-workflow`
1. **Runtime Data Client** (developers) → chapters: `16-workflow-clients`

## From: Workflow & Studio — 4. Workflow is sibling content

Workflow is **not** a separate product database and not a Mongo collection you invent. It is ordinary `memorix-record/2` content:

```json
{
 "format": "memorix-record/2",
 "recordId": "wi-100",
 "revision": 2,
 "objectType": "work-items",
 "contentType": "workflow",
 "dataCategory": "entity",
 "concept": {
 "title": "Workflow for WI-100",
 "identifiers": {
 "primary": {
 "kind": "workItemId",
 "value": "WI-100",
 "issuer": "opx-source"
 }
 }
 },
 "data": {
 "state": "in-progress",
 "assignedTo": ["opx-reviewers"],
 "steps": [
 { "id": "triage", "status": "done" },
 { "id": "opx-review", "status": "open" }
 ]
 },
 "_system": {
 "state": "active",
 "createdAt": "2026-07-22T09:00:00.000Z",
 "modifiedAt": "2026-07-22T11:00:00.000Z"
 }
}
```

Composition with the same `recordId` yields siblings — for example `work-items-snapshots` + `work-items-workflow` — without flattening.

KnowX review pattern (book `12`): content-hosted claims often carry:

- `contentType: "knowx"` — the claim
- `contentType: "workflow"` — assignment / pending-review
- `contentType: "confirmations"` — accept/reject decision

Do **not** stuff review UI state into provenance. Use workflow / confirmations siblings.

---

## From: Workflow & Studio — 5. Workflow HTTP (`/api/workflow`)

OpenAPI family: **Workflow**. Two operations mirror Studio Explore workflow edit.

### 5.1 Read — `GET /api/workflow`

```http
GET /api/workflow?id=wi-100
x-memorix-org-id: sandbox…
x-memorix-agent-ids: opx
```

Response shape (conceptual):

```ts
{
 scope: MemorixScope;
 id: string | null;
 contentType: "workflow";
 record: MemorixRecordV2 | null;
 currentRevision: number | null;
 note?: string;
}
```

Notes:

- `contentType` is fixed to `"workflow"`.
- Missing workflow returns a null `record` (and null revision) rather than inventing empty steps.
- You can also read via the data plane (`/api/data/content?objectType=…&contentType=workflow&id=…`). The workflow family exists so operator clients have a stable, narrow contract.

### 5.2 Write — `PUT /api/workflow`

Exact-revision edit (optimistic concurrency):

```http
PUT /api/workflow
x-memorix-org-id: sandbox…
x-memorix-agent-ids: opx
content-type: application/json
```

```json
{
 "id": "wi-100",
 "expectedRevision": "2",
 "record": {
 "format": "memorix-record/2",
 "recordId": "wi-100",
 "revision": 2,
 "objectType": "work-items",
 "contentType": "workflow",
 "dataCategory": "entity",
 "concept": {
 "title": "Workflow for WI-100",
 "identifiers": {
 "primary": {
 "kind": "workItemId",
 "value": "WI-100",
 "issuer": "opx-source"
 }
 }
 },
 "data": {
 "state": "pending-review",
 "assignedTo": ["opx-reviewers"]
 },
 "_system": {
 "state": "active",
 "createdAt": "2026-07-22T09:00:00.000Z",
 "modifiedAt": "2026-07-22T11:00:00.000Z"
 }
 }
}
```

| Field | Role |
|---|---|
| `id` | Subject `recordId` |
| `record` | Full V2 workflow envelope (`contentType` must be `workflow`) |
| `expectedRevision` | Exact revision the client believes is current |
| `currentRevision` (optional) | When set and mismatched, service returns **409** |

Success response (conceptual): `scope`, `id`, `expectedRevision`, `currentRevision`, `status`, `conflict: false`.

Conflict: **409** — re-GET, merge operator intent, retry with the new revision. Studio shows this as a stale-edit conflict (see migration book screenshot `17-stale-conflict`).

### 5.3 Error matrix (workflow-focused)

| Status | Likely meaning | Fix |
|---|---|---|
| 400 | Bad body / validation / singular agent header | Fix envelope + plural `agent-ids` |
| 403 | Forbidden for this scope | Check org / agents / auth |
| 409 | Stale revision / conflict | Re-read; retry exact revision |
| 503 | Service unavailable (often durable mode without Mongo) | Set prod mode + `MONGO_URI`, or use documented dev mode |

Always validate locally when iterating:

```bash
npx memorix-format validate-v2 ./work-items-workflow.json
```

---

## From: Runtime Data Client — 16. Workflow clients

Workflow is **ordinary sibling content** on the subject.

- Read/write through the data API (and `/api/workflow` as a specialized view of the same rules).
- Exact revision required for updates.
- Explicit composition when the UI also needs snapshot/analysis.
- No separate “workflow database” semantics.
- Studio workflow surfaces are views over canonical content operations.

### OpX example — edit WI-100 workflow

1. GET workflow sibling for `wi-100` → note `revision`.
2. PATCH assignee / step with that revision.
3. On conflict, re-read, merge, retry.
4. Compose with snapshot when the page shows both status and assignment.

```ts
async function editWorkflow(recordId: string, nextAssignee: string) {
 const current = await getContent({
 objectType: "work-items",
 contentType: "workflow",
 recordId,
 });
 await writeContent({
 op: "patch",
 objectType: "work-items",
 contentType: "workflow",
 recordId,
 precondition: { kind: "revision", revision: current.revision },
 patch: [{ op: "set", path: "data.assignee", value: nextAssignee }],
 });
}
```

See also [Workflow & Studio](../../09-workflow-and-studio/developers/BOOK.md).

---

## Also see

- **Format for Dummies** (`01-format-for-dummies`) — Mental model of the record envelope — OT/CT, composition, discriminators, and what is not stored on the record.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
