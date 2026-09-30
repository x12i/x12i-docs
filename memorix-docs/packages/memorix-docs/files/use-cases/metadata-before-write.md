# Discover effective metadata before writing

> **Use case id:** `metadata-before-write`
> **Goal:** Load views/writes from /api/metadata so clients do not invent shapes.
> **Audiences:** developers
> **Tags:** metadata, http

## Reading path

1. **Runtime Data Client** (developers) → chapters: `3-metadata-discovery-for-runtime-clients`
1. **Metadata, Agents, Abstracts & Mappings** (developers) → chapters: `7-views-writes-and-the-client-effective-metadata-pattern`, `9-install-and-publish-never-auto`

## From: Runtime Data Client — 3. Metadata discovery for runtime clients

Before constructing reads and writes, discover **effective** metadata for your scope.

Clients typically need:

- Effective object types and content types
- Data categories and routing implications
- Discriminator metadata (path, required/default)
- Property / schema / view descriptors for UI and validation
- Lifecycle rules where exposed
- Abstract types and bindings
- Relationship definitions
- Mapping / write capabilities relevant to your job

### Raw vs effective

| Kind | Meaning for clients |
|---|---|
| Raw pack metadata | What was installed/published |
| **Effective** metadata | What this `orgId` + `agentIds[]` resolves to *now* |

Prefer effective endpoints for runtime addressing. Inheritance provenance and multi-agent conflict resolution are server concerns; clients should treat conflicts as metadata errors to surface, not silently pick a winner.

### Caching guidance

- **You may** cache effective metadata for the duration of one user operation or short request batch.
- **You must** invalidate when the org’s metadata fingerprint/checksum changes, or after install/publish.
- **You must not** hardcode Mongo collection names derived from types.
- On metadata validation errors, fail closed — do not guess addresses.

### Practical flow

1. `GET /api/openapi.json` — learn operation IDs and schemas.
2. `GET /api/metadata/...` — resolve kinds, object/content types, abstracts, views (exact paths in OpenAPI).
3. Confirm discriminator defaults before writing multi-instance content.
4. Drive list columns and forms from view/property descriptors — do not invent host-side schemas.

### OpX example

For `sandboxabc123` + `opx`, discover that `work-items` exposes `snapshots`, `workflow`, `analysis`, `decisions`; that `People` is an abstract over `employees` ∪ `contractors`; that relationship definition `employee-owns-work-item` exists. Only then address `wi-100` or Alex.

```bash
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/metadata/kinds" | head
```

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

## From: Metadata, Agents, Abstracts & Mappings — 9. Install and publish — never auto

Hard product behavior: **Intelligence may propose metadata. Install/publish is always an explicit human or API step.**

![Explicit metadata installation](../screenshots/19-explicit-metadata-installation.png)

### Why never auto-install

- Metadata changes change what engines will run next.
- Accidental install on a shared org is a production incident.
- Proposals can be wrong, incomplete, or unsafe — review is the product.

### What install does / does not

| Install **does** | Install **does not** |
|---|---|
| Write agents, object/content types, abstracts, relationship definitions, sources, services, pipelines, views/writes into the **org metadata DB** | Create subject records (Alex, WI-100, PB-2, …) |
| Change **effective metadata** for the scoped `agentIds[]` | Pull Memory or run pipelines |
| Make vocabulary legal for `/api/data` and Studio Design | Materialize relationship **instances** or seed subject DBs |
| Record install/publish ledgers (operational) | Replace the need for Operate / data-plane writes |

**One line:** install makes the vocabulary live; subject data still needs Memory/pipeline or `/api/data` writes.

### Routes

| Route | Meaning |
|---|---|
| `POST /api/metadata/validate` | Check a pack without making it live |
| `POST /api/metadata/install` | Install into the org metadata DB for the scoped agents |
| `POST /api/metadata/publish` | Publish / promote a validated set per product policy |
| `GET /api/metadata/packs` | List known packs |

`@x12i/memorix-metadata-runtime` is the in-process helper behind those routes. Host apps that only talk HTTP never need to import it.

### Ops acceptance flow

1. Start fresh `sandbox*` + `agentIds: ["opx"]`.
2. Validate the opx pack (or the subset you are changing).
3. Install explicitly.
4. Fetch `/api/metadata/effective` and confirm `People`, `work-items`, relationship definitions, sources.
5. Only then run Memory / pipelines / relationship verify.

If an intelligence proposal looks wrong, **reject it**. Do not install “to see what happens” on a shared org.

Full propose / profile / artifact flow (how proposals are produced and reviewed): [Structural Intelligence](../../10-intelligence/developers/BOOK.md). This book only owns the **install boundary**: proposals are never live until an explicit install/publish.

---

## Also see

- **Structural Intelligence** (`10-intelligence`) — Profile data, proposals with evidence, human install boundary.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
