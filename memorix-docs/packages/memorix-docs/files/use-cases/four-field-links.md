# Link subjects with four-field relationships

> **Use case id:** `four-field-links`
> **Goal:** Define relationships, expand on read, never store associated* on records.
> **Audiences:** developers
> **Tags:** relationships, links

## Reading path

1. **Relationships & Memory** (developers) → chapters: `3-relationships-four-field-links-only`, `5-reads-virtual-expansion`, `9-hard-rules-relationships-memory`
1. **Runtime Data Client** (developers) → chapters: `8-relationship-reads`, `15-relationship-mutation-boundary`

## From: Relationships & Memory — 3. Relationships — four-field links only

**Trusted writer:** `@x12i/memorix-relationships` only. 
**Store:** `@x12i/memorix-relationship-store` (Candidate C, org-scoped per data category).

Hard rule **#3**: links remember endpoints and meaning — they never copy target payloads.

### The only stored link shape

```ts
{
 relationshipId: string; // deterministic
 relationshipDefinitionId: string; // which definition produced this link
 fromRecordId: string;
 toRecordId: string;
}
```

Nothing else belongs on the persisted link:

- No nested employee snapshots
- No job context blobs
- No revision copies of either side
- No `associated*` root buckets on subject records

Job context and revisions live in **operational evidence**, captured via data-plane expansion when the engine needs them — never denormalized onto the link.

### Why four fields

Older shapes nested full related records under `associated*`. That duplicated data, mixed navigation with evidence, and made writes unsafe. The new path:

```text
Same recordId → composition (siblings)
Different recordIds → relationship (four-field link)
```

### Definition (metadata) vs link (data)

| Layer | Example |
|---|---|
| Relationship **definition** (metadata) | `people-assigned-to-work-items` |
| Materialized **link** (data) | `{ relationshipId, relationshipDefinitionId, fromRecordId: "…Alex…", toRecordId: "wi-100" }` |

Definitions are authored in packs and installed with other metadata. Links are produced by the engine.

Studio Design shows definitions:

![Relationship definition](../screenshots/06-relationship-definition.png)

### Ops definitions (subset)

From `memorix-opx-pack`:

| Id | Meaning |
|---|---|
| `people-assigned-to-work-items` | Person assigned to perform a work item |
| `work-items-use-playbooks` | Work item follows reusable procedures |
| `activity-events-about-work-items` | Activity event reports progress on a work item |
| `work-items-depend-on-work-items` | Work item depends on another work item |
| `people-collaborate-with-people` | Two people collaborate (undirected) |

Example definition sketch:

```json
{
 "id": "people-assigned-to-work-items",
 "name": "People assigned to work items",
 "meaning": "A person (employee or contractor) is assigned to perform a work item",
 "directionality": "directed",
 "from": { "abstractType": "People", "property": "assignedWorkItems" },
 "to": { "abstractType": "WorkItems", "property": "assignedPeople" },
 "discoveryRules": [
 {
 "id": "from-source-assignee",
 "kind": "source-field",
 "sourcePath": "assigneeId",
 "notes": "opx-source work-items.assigneeId resolves across employees and contractors"
 }
 ]
}
```

Abstract endpoints (`People`, `WorkItems`) compile to concrete binding plans — the engine does not invent Cartesian products.

---

## From: Relationships & Memory — 5. Reads — virtual expansion

`@x12i/memorix-data` can expand relationships **virtually** at read time:

```ts
// Conceptual read options
{
 relationships: {
 include: true,
 depth: 1,
 expandContentTypes: ["snapshots"], // optional projection of targets
 },
}
```

Rules:

- Expansion is **calculated** for the response — it does not paste payloads into stored links.
- Unresolved targets remain visible as unresolved (Studio shows this clearly).
- Expanding content types is a read convenience; writers still address concrete content separately.

![Link traversal / expansion](../screenshots/07-link-traversal-expansion.png)

![Unresolved relationship](../screenshots/08-unresolved-relationship.png)

### Composition vs relationship on read

| Same `recordId` | Different `recordId`s |
|---|---|
| Composition / siblings | Relationship expansion |
| `getContent` / compose APIs | `relationships.include` |
| Snapshot + workflow + analysis on WI-100 | Alex → WI-100 assignment link |

---

## From: Relationships & Memory — 9. Hard rules (relationships & memory)

1. Acceptance orgs are fresh `sandbox*` with `agentIds: ["opx"]`.
2. Permanent narrative is non-cyber **ops**.
3. Relationships are **four-field links only** — no `associated*` storage, no copied payloads.
4. Abstracts stay virtual — relationship definitions may *reference* abstracts; links still store concrete `recordId`s.
5. Mutations go through the data plane / trusted writers — never direct Mongo domain writes.
6. Memory secrets via **`credentialRef` only**.
7. Memory stops at raw — no promote / analysis / relationship discovery inside Memory.
8. No ad-hoc product link PUT/DELETE (**405**).
9. Deterministic fixtures only for acceptance — no live AI required.

Full list: [HARD-RULES.md](../../HARD-RULES.md).

---

## From: Runtime Data Client — 8. Relationship reads

Default content reads contain **no** relationships. Expansion is opt-in.

### Capabilities

- Explicit relationship include / `expandRelationships`
- Forward and inverse traversal as exposed
- Filter by relationship definition
- Independent relationship pagination
- Selected target content types
- Abstract target projection where supported
- Depth-one default / hard limits
- Unresolved targets surfaced (do not invent data)
- Related-property filter/sort only when bounded
- Diagnostics when a query would be unbounded

### Virtual wrapper

```json
{
 "source": {
 "format": "memorix-record/2",
 "recordId": "employee-10",
 "objectType": "employees",
 "contentType": "snapshots"
 },
 "relationships": {
 "items": [
 {
 "definition": "employee-owns-work-item",
 "fromRecordId": "employee-10",
 "toRecordId": "wi-100",
 "targetStatus": "resolved"
 }
 ],
 "pageInfo": {}
 }
}
```

Clarify:

- Target content is **current at read time**.
- Target content is **never copied onto the source** as authoritative storage.
- Updating Alex’s snapshot changes future expansions; the **stored link remains four fields**.
- Clients **must not** persist the expansion wrapper as the system of record.

### Four-field links only

Authoritative storage is the central relationships collection: definition + endpoints (+ allowed link metadata). No root `associated*`, no copied neighbor payloads, no relationship sibling content as product storage.

### Unresolved targets

If `wi-100` was removed or never landed, expansion may return `targetStatus: "unresolved"`. Treat that as readable state — decide whether to retry later or show a gap in the UI.

### Ops story

Alex owns WI-100. Get Alex’s snapshot with relationship include for `employee-owns-work-item`. You see a four-field link and optionally the current WI-100 target. Patch Alex’s title → link unchanged → next expansion shows the new title on the source and current WI-100 on the target.

---

## From: Runtime Data Client — 15. Relationship mutation boundary

Ordinary clients **cannot** manually create arbitrary relationship links.

| Allowed | Forbidden |
|---|---|
| Trigger authorized discover / verify / rebuild when exposed | Product `PUT`/`DELETE` of individual links (`405` on ad-hoc mutation) |
| Rebuild **one** relationship definition | Assume metadata publish auto-rebuilds all links |
| Read / expand four-field links | Copied associated payloads |
| | Relationship sibling writes as authoritative storage |
| | Root `associated*` writes |

Materialization belongs to `@x12i/memorix-relationships` / pipelines — not to host apps inventing edges.

### Ops story

After Alex and WI-100 snapshots exist, a discover/materialize step creates a four-field `employee-owns-work-item` link. Updating Alex’s title does **not** rewrite the link. Rebuilding that definition refreshes links for that definition only. Metadata install alone does not magically rebuild.

```bash
# Verify / rebuild — not ad-hoc link CRUD
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/relationships/..."
```

---

## Also see

- **Format for Dummies** (`01-format-for-dummies`) — Mental model of the record envelope — OT/CT, composition, discriminators, and what is not stored on the record.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
