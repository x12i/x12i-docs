# Install the OpX pack

> **Use case id:** `install-opx-pack`
> **Goal:** Explicitly install packId opx into a fresh sandbox* org with agentIds ["opx"].
> **Audiences:** developers, builders
> **Tags:** opx, install, metadata

## Reading path

1. **OpX Agent Pack** (developers) → chapters: `d-install-and-sandbox-run`, `the-central-mental-model`

## From: OpX Agent Pack — D — Install and sandbox run

```bash
# Prefer monorepo stack
node scripts/dev-stack.mjs

# Explicit install
POST /api/metadata/install  { "packId": "opx", "confirm": true }
# headers: x-memorix-org-id: sandbox… · x-memorix-agent-ids: opx
```

Checklist:

- [ ] Fresh `sandbox*` org
- [ ] `agentIds: ["opx"]`
- [ ] `packId: "opx"` install with confirm
- [ ] Memory pull from `opx-source` succeeds
- [ ] Explore shows Alex / WI-100 composition as documented

KnowX install order: `opx` then `knowx`.

---

## From: OpX Agent Pack — The central mental model

```text
Pack (metadata + fixtures)
  → explicit metadata install (packId: "opx")
  → Memory pull from localhost opx-source
  → Pipelines write subjects / materialize links
  → Explore / HTTP asserts composition + relationships
```

```mermaid
flowchart LR
  Pack[memorix-opx-pack] --> Install[metadata install]
  Install --> Source[opx-source]
  Source --> Pull[Memory pull]
  Pull --> Pipes[pipelines]
  Pipes --> Explore[Explore / HTTP]
```

An agent pack answers: *what vocabulary, sources, pipelines, and deterministic samples prove this agent works on Memorix?*

---

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
