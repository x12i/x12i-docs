# List, filter, and paginate correctly

> **Use case id:** `lists-cursors-pagination`
> **Goal:** Use cursors, pageInfo, and query grammar without inventing offsets.
> **Audiences:** developers
> **Tags:** lists, cursor, http

## Reading path

1. **Lists, Queries, Pagination** (developers) → chapters: `3-common-list-response-pageinfo-contract`, `8-cursor-contract`, `9-pagination-guarantees`, `21-client-side-iteration-patterns`

## From: Lists, Queries, Pagination — 3. Common list response / `pageInfo` contract

### 3.1 Concrete content page (HTTP)

```http
GET /api/data/content?objectType=work-items&contentType=snapshots&limit=50&cursor=<opaque>
x-memorix-org-id: sandboxabc123
x-memorix-agent-ids: opx
```

```json
{
 "scope": { "orgId": "sandboxabc123", "agentIds": ["opx"] },
 "addressing": {
 "orgId": "sandboxabc123",
 "objectType": "work-items",
 "contentType": "snapshots",
 "id": null
 },
 "records": [ /* memorix-record/2 … */ ],
 "pageInfo": { "nextCursor": "mrxq1...." },
 "unresolvedRelationships": [],
 "currentRevision": null
}
```

### 3.2 Abstract page (HTTP)

```json
{
 "scope": { "orgId": "sandboxabc123", "agentIds": ["opx"] },
 "abstractType": "People",
 "records": [
 {
 "abstractType": "People",
 "recordId": "employee-10",
 "objectType": "employees",
 "dataCategory": "entity",
 "contentType": "snapshots",
 "properties": { }
 }
 ],
 "pageInfo": { "nextCursor": null }
}
```

### 3.3 Package-level result

Inside `@x12i/memorix-data`, list results use `items` + optional `nextCursor`. HTTP maps that to `records` + `pageInfo.nextCursor` (null when exhausted). Relationship sections expose `items` + `pageInfo: { limit, nextCursor? }`.

### 3.4 Clarifications

| Situation | Contract |
|---|---|
| Empty list | HTTP 200, empty array, `nextCursor` null/omitted |
| Missing single get | Not-found class error — not an empty list |
| Totals | **May be absent** even when pagination works — do not require `totalCount` |
| Relationship pagination | Independent from source-content pagination |
| Expanded targets | Virtual; never part of stored source |
| Diagnostics | Related-property and some operational lists may include plan diagnostics |

`PageInfo` (OpenAPI): `nextCursor` (string \| null) and optionally `limit`. Do not assume `hasMore`, query-plan dumps, or correlation ids unless the accepted schema includes them.

---

## From: Lists, Queries, Pagination — 8. Cursor contract

Cursors are opaque tokens. Product encoding uses a versioned prefix (e.g. `mrxq1.…`) wrapping a payload that includes:

- cursor version + kind (`concrete` | `abstract`) 
- **query shape hash** bound to filters + sort + addressing 
- continuation position (sort values + internal storage key) 

### 8.1 Public rules

| Rule | Why |
|---|---|
| Opaque | Clients never parse or mint cursors |
| Bound to query shape | Changing filters/sort/addressing → `READ_CURSOR_MISMATCH` |
| Bound to kind | Concrete cursor ≠ abstract cursor |
| No credentials | Cursor must not carry secrets or unrestricted payloads |
| Forward continuation | Resume with the **same** query + `nextCursor` |
| Exhausted | `nextCursor` null/omitted → done |

### 8.2 Error matrix

| Condition | Code (package) | Client action |
|---|---|---|
| Malformed / wrong prefix | `READ_CURSOR_INVALID` | Restart query from the beginning |
| Unsupported version | `READ_CURSOR_INVALID` | Restart; upgrade client expectations |
| Shape / kind mismatch | `READ_CURSOR_MISMATCH` | Restart with one consistent query |
| Cursor from another endpoint | mismatch / invalid | Do not reuse across routes |
| Referring to removed data | Continue or shorten pages | Treat as concurrent mutation (ch. 20) |

**When the query shape changes, restart.** Do not “fix” a cursor by editing it.

---

## From: Lists, Queries, Pagination — 9. Pagination guarantees

### 9.1 What is guaranteed

- Forward cursor pagination with stable ordering **for a fixed sort + tie-breaker** under quiet data 
- Page size clamped to an accepted max (content lists: default **50**, max **200**) 
- Empty final page signal via null/omitted `nextCursor` 
- Org isolation: another org’s WI-100 never appears in your page 

### 9.2 What is **not** promised

| Question | Honest answer |
|---|---|
| Snapshot-isolated pages? | **No** — do not promise snapshot isolation unless a read token exists |
| Concurrent inserts? | May appear on later pages |
| Concurrent deletes? | May shorten later pages |
| Updates to sort fields? | May move an item across boundaries (rare duplicate/gap under change) |
| Reverse pagination? | Not a public contract |
| Unlimited cursor TTL? | Do not retain cursors indefinitely; restart if mismatch/expiry occurs |
| Metadata change mid-abstract-iteration? | Effective union may change with `agentIds[]` / pack updates — restart |

### 9.3 Safe client guidance

**Stable data:** paginate once; process; optionally re-list with a watermark filter (`_system.modifiedAt` / business field) if metadata allows.

**Concurrent data:** design handlers idempotent; prefer keys (`recordId` + `contentType` + discriminator) for side effects; for exports use an operational job (ch. 16) instead of a hours-long cursor walk.

---

## From: Lists, Queries, Pagination — 21. Client-side iteration patterns

### 21.1 Safe page loop (HTTP)

```ts
async function iterateWorkItemSnapshots(baseUrl: string, headers: HeadersInit) {
 let cursor: string | null = null;
 const filter = encodeURIComponent(
 JSON.stringify([{ field: "data.status", op: "eq", value: "in-progress" }]),
 );
 const sort = encodeURIComponent(
 JSON.stringify([{ field: "recordId", direction: "asc" }]),
 );

 for (;;) {
 const qs = new URLSearchParams({
 objectType: "work-items",
 contentType: "snapshots",
 limit: "50",
 });
 // Pass filter/sort only when your service build wires them (see OpenAPI).
 qs.set("filter", filter);
 qs.set("sort", sort);
 if (cursor) qs.set("cursor", cursor);

 const res = await fetch(`${baseUrl}/api/data/content?${qs}`, { headers });
 if (!res.ok) throw new Error(await res.text());
 const body = await res.json();

 for (const record of body.records ?? []) {
 await handle(record); // idempotent on recordId+revision
 }

 cursor = body.pageInfo?.nextCursor ?? null;
 if (!cursor) break;
 }
}
```

### 21.2 Checklist

- Preserve the **exact** query between pages 
- On process restart, reuse stored cursor **only** with the same shape; on mismatch, restart 
- Avoid duplicate side effects (upsert by business key / revision) 
- Iterate abstract unions with abstract cursors — do not merge concrete pages yourself unless you reimplement the merge contract 
- Paginate relationships independently from content 
- Prefer export jobs for huge extracts 

---

## Also see

- **Runtime Data Client** (`02-runtime-data-client`) — Connection, scope, exact reads, writes, compose, abstracts, and client anti-patterns through Memorix Service / OpenAPI.
- **Data Access Patterns** (`04-data-access-patterns`) — Decision matrix — best / acceptable / forbidden access methods for real client tasks.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
