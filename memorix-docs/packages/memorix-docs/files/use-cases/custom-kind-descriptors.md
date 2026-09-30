# Store custom UI kind descriptors

> **Use case id:** `custom-kind-descriptors`
> **Goal:** Use kindDeclarations / extensions for client-owned tabs without a new engine.
> **Audiences:** developers
> **Tags:** metadata, kinds, ui

## Reading path

1. **Metadata, Agents, Abstracts & Mappings** (developers) → chapters: `8-built-in-vs-custom-kinds`
1. **Agent Packs & OpX** (developers) → chapters: `5-custom-kinds-in-a-pack`

## From: Metadata, Agents, Abstracts & Mappings — 8. Built-in vs custom kinds

Platform engines understand a fixed set of **built-in** kinds, including:

`agents`, `object-types`, `abstract-types`, `abstract-bindings`, `relationships`, `mappings`, `views`, `writes`, `pipelines`, `sources`, `services`, `schedules`, … plus `kind-declarations`.

Clients that need product-specific descriptor families **declare** namespaced custom kinds instead of forking tier-1 code.

| Concern | How |
|---|---|
| Declare a kind | `kindDeclarations[]` — id like `acme.ui-tabs`, `name`, `schemaVersion`, optional `itemSchema` |
| Author items | `extensions["acme.ui-tabs"]` — each item needs `id` |
| Store / resolve | Same multi-agent inheritance as built-ins (`kind` + `id`) |
| Catalog | Built-ins keep fixed Catalox catalogs; custom items share `memorix-extensions` |
| Engines | **Do not** interpret custom kinds — data / relationships / pipelines ignore them |

**Kind id rules:**

- Dotted lowercase namespace (`acme.ui-tabs`)
- Not a built-in id
- Not a forbidden operational id (`pipeline-runs`, `leases`, …)

### Worked example

Pack fragment (see also [`memorix-metadata/examples/custom-kinds/acme-ui-tabs.pack.json`](../../../memorix-metadata/examples/custom-kinds/acme-ui-tabs.pack.json)):

```json
{
 "kindDeclarations": [
 {
 "id": "acme.ui-tabs",
 "name": "UI Tabs",
 "description": "Client-owned tab layouts for object detail screens (store/resolve only).",
 "schemaVersion": "acme.uiTabs.v1",
 "itemSchema": {
 "type": "object",
 "required": ["id", "title", "objectType"],
 "properties": {
 "id": { "type": "string" },
 "title": { "type": "string" },
 "objectType": { "type": "string" },
 "tabs": { "type": "array" }
 }
 }
 }
 ],
 "extensions": {
 "acme.ui-tabs": [
 {
 "id": "employee-detail",
 "title": "Employee detail",
 "objectType": "employees",
 "schemaVersion": "acme.uiTabs.v1",
 "tabs": [
 { "id": "overview", "label": "Overview" },
 { "id": "history", "label": "History" }
 ]
 }
 ]
 }
}
```

### HTTP for kinds

```http
GET /api/metadata/kinds
GET /api/metadata/kinds/acme.ui-tabs
GET /api/metadata/definition?kind=acme.ui-tabs&id=employee-detail
```

`GET /api/metadata/kinds` returns `builtIn` registry rows plus effective `custom` kind-declarations for the scope. Studio browsing for custom kinds may lag the API — treat HTTP as the source of truth today.

---

## From: Agent Packs & OpX — 5. Custom kinds in a pack

When a client needs a descriptor family that is **not** a built-in kind, declare it on the pack and ship items:

```json
{
 "format": "memorix-metadata/1",
 "agentId": "opx",
 "kindDeclarations": [
 {
 "id": "acme.ui-tabs",
 "name": "UI Tabs",
 "schemaVersion": "acme.uiTabs.v1"
 }
 ],
 "extensions": {
 "acme.ui-tabs": [
 {
 "id": "employee-detail",
 "title": "Employee detail",
 "objectType": "employees"
 }
 ]
 }
}
```

Full worked pack: [`memorix-metadata/examples/custom-kinds/acme-ui-tabs.pack.json`](../../../memorix-metadata/examples/custom-kinds/acme-ui-tabs.pack.json).

### Rules of thumb

| Rule | Detail |
|---|---|
| Namespaced ids | `vendor.feature` (e.g. `acme.ui-tabs`) |
| Inheritance | Child agents may override items by same `kind` + `id` |
| Parent kinds | A child pack may reference a kind declared on an already-installed parent |
| Execution | Custom kinds are **store/resolve only** — pipelines and the data plane do **not** execute them |
| Prefer built-ins | Use object types, views, and writes for Memorix-native shape; custom kinds for client-owned descriptors |

Read back via effective metadata / `GET /api/metadata/kinds` after install.

---

## Also see

- **Workflow & Studio** (`09-workflow-and-studio`) — Design · Operate · Explore — scope bar ≡ headers, workflow siblings, embedding guidance. Builders primary.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
