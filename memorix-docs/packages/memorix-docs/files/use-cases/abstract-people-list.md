# Multi-type abstract list (People)

> **Use case id:** `abstract-people-list`
> **Goal:** List across concrete types via abstracts and reverse-map writes.
> **Audiences:** developers
> **Tags:** abstracts, metadata, http

## Reading path

1. **Metadata, Agents, Abstracts & Mappings** (developers) → chapters: `5-abstracts-virtual-unions-only`, `7-views-writes-and-the-client-effective-metadata-pattern`
1. **Runtime Data Client** (developers) → chapters: `7-abstract-reads`, `12-abstract-writes`

## From: Metadata, Agents, Abstracts & Mappings — 5. Abstracts — virtual unions only

Hard rule **#4:** abstracts are the agent vocabulary — virtual projections over concrete object-type members. **No** abstract collections, **no** abstract `recordId`. Names are domain nouns (`People`, `WorkItems`, `Content`), never product-branded.

![Abstracts & bindings](../screenshots/05-abstracts-bindings.png)

### Why abstracts exist

Callers often want “all people” without knowing whether a subject is an `employees` or `contractors` record. An abstract type (`People`) is a **union projection** over concrete bindings. Services speak only abstracts; writers always land on concrete members.

```text
People (abstract, virtual)
 ├─ employees (concrete) — snapshots via mapping
 └─ contractors (concrete) — snapshots via mapping
```

There is no `people` Mongo collection and no `recordId` namespace owned by the abstract.

### Abstract type (ops)

```json
{
 "id": "People",
 "name": "People",
 "meaning": "Employees and contractors who perform operational work",
 "category": "entity",
 "properties": [
 { "id": "title", "valueType": "string", "required": true },
 { "id": "role", "valueType": "string", "required": true },
 { "id": "lens", "valueType": "string", "required": false }
 ]
}
```

### Binding (union)

```json
{
 "id": "people-employees-contractors",
 "abstractType": "People",
 "concreteObjectTypes": ["employees", "contractors"],
 "union": true,
 "notes": "People = Employees ∪ Contractors. No abstract records exist.",
 "members": [
 {
 "objectType": "employees",
 "contentType": "snapshots",
 "properties": [
 {
 "abstractProperty": "title",
 "contentType": "snapshots",
 "mappingId": "opx-people-abstract-employees"
 }
 ]
 },
 {
 "objectType": "contractors",
 "contentType": "snapshots",
 "properties": [
 {
 "abstractProperty": "title",
 "contentType": "snapshots",
 "mappingId": "opx-people-abstract-contractors"
 }
 ]
 }
 ]
}
```

Studio Explore can list the union:

![People union](../screenshots/11-people-union.png)

### Reads vs writes

| Operation | API idea | Where it lands |
|---|---|---|
| List / get abstract | `listAbstract` / `getAbstract` (data plane) | Virtual projection over concrete stores |
| Patch abstract | `patchAbstract` | Reverse mapping → **one** concrete writer patch |
| Write concrete | ordinary data write | Concrete `objectType` + `contentType` |

```mermaid
flowchart LR
 Abs[Abstract People] --> Emp[employees]
 Abs --> Con[contractors]
 Patch[patchAbstract] --> Map[reverse mapping]
 Map --> Writer[concrete patch via memorix-data]
```

See also [diagrams/abstract-reverse-write.md](../diagrams/abstract-reverse-write.md).

### Reverse patch rules

1. The caller patches **abstract properties** (for example `title`).
2. Metadata bindings + mappings choose **which concrete object type** and **which content paths** receive the write.
3. Exactly **one** concrete writer target is selected for a given patch context (union members are not written in parallel as “abstract records”).
4. The data plane still enforces ordinary revision / concurrency rules on the concrete content.
5. If reverse mapping cannot resolve a unique writer, the patch fails — do not invent an abstract identity.

### What abstracts are not

- Not a second database
- Not a place to store relationship payloads
- Not a substitute for four-field relationship links
- Not auto-created when you invent a nice name in a host app — they must be declared and installed

---

## From: Metadata, Agents, Abstracts & Mappings — 7. Views, writes, and the client effective-metadata pattern

Integrators should not invent list columns or write forms in the host. Load effective metadata, then drive UI from descriptors.

### Pattern

```text
1. Resolve effective metadata for (orgId, agentIds[])
2. Read views / writes / objectTypes / abstracts / custom kinds
3. Render UI columns and forms from those descriptors
4. Address data only with concrete types (or abstract reverse-write)
5. Never bypass the service with direct Mongo domain writes
```

Example client sketch:

```ts
const effective = await fetch("/api/metadata/effective", {
 headers: {
 "x-memorix-org-id": orgId, // sandbox…
 "x-memorix-agent-ids": "opx",
 },
}).then((r) => r.json());

const employeeSnapshotWrite = effective.writes.find(
 (w) => w.id === "opx-employees-snapshots",
);

// Drive form identity / required fields from employeeSnapshotWrite
// Then POST/PATCH via /api/data against objectType: "employees", contentType: "snapshots"
```

### Built-in views / writes vs custom kinds

Prefer built-in `views` and `writes` when the need is first-class Memorix shape or Studio-compatible UI composition. Use **custom kinds** (next chapter) when another client owns a descriptor vocabulary the platform should only store and resolve.

---

## From: Runtime Data Client — 7. Abstract reads

Abstracts are **virtual projections** over concrete records. There is no `People` collection and no abstract `recordId`.

### Operations

- **Get** one abstract projection by concrete identity under an abstract type.
- **List** an abstract union (e.g. People = employees ∪ contractors).
- Each hit retains concrete `recordId` + `objectType`.
- Direct **pushdown** filters run when the service can map them; unsupported non-pushdown queries fail clearly.
- Cross-collection pagination is deterministic when exposed — trust the cursor, do not reimplement merges.
- Abstract binding/provenance appears where the API exposes it.

### OpX example — list People

```bash
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/data/abstract?abstractType=People&limit=50"
```

Alex may appear as `objectType: "employees"`. A contractor peer appears as `objectType: "contractors"`. Both are People in the UI; neither is stored under a People collection.

### May / must-not

- **You may** bind UI forms to abstract property names when bindings exist.
- **You must not** construct abstract storage paths or invent abstract record ids.
- **You must not** write “into People” except via supported abstract reverse-write (`patchAbstract`) that targets one concrete member.

---

## From: Runtime Data Client — 12. Abstract writes

Supported flow: **`patchAbstract`** (name per OpenAPI / data plane).

1. Abstract type (e.g. `People`)
2. Concrete `recordId` (Alex)
3. Expected **concrete** revision
4. Abstract-shaped changes
5. Binding resolution → generated concrete update plan
6. **One** concrete mutation

### Failures (fail closed)

| Failure | Meaning |
|---|---|
| Concrete record not a union member | Alex’s type not in People |
| Unknown abstract property | No binding |
| Non-reversible binding | Cannot map write safely |
| Multi-target binding | Would touch more than one concrete path |
| Conflicting reverse paths | Ambiguous plan |
| Stale concrete revision | Refetch and retry |
| Invalid generated path | Plan rejected |

Abstract writes **never** create abstract records. They only reverse-map onto concrete content.

### OpX example — patch People.title

```ts
await patchAbstract({
 abstractType: "People",
 recordId: "employee-10", // Alex
 expectedRevision: 4,
 changes: [{ op: "set", path: "title", value: "Operations lead" }],
});
// → one concrete employees snapshot patch
```

---

## Also see

- **Data Access Patterns** (`04-data-access-patterns`) — Decision matrix — best / acceptable / forbidden access methods for real client tasks.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
