# Run the OpX harness

> **Use case id:** `run-opx-harness`
> **Goal:** Bring opx-source up, reset, accept, and tear down with memorix-opx-harness.
> **Audiences:** developers, builders
> **Tags:** opx, harness, acceptance

## Reading path

1. **OpX Agent Pack** (developers) → chapters: `c-harness`, `d-install-and-sandbox-run`

## From: OpX Agent Pack — C — Harness

```bash
cd memorix-opx-pack
node scripts/harness.mjs up       # start opx-source
node scripts/harness.mjs accept   # acceptance against isolated org
node scripts/harness.mjs reset
node scripts/harness.mjs down
```

Bins: `memorix-opx-source` · `memorix-opx-harness`.

Scope constant: `{ orgId: "fieldstone", agentIds: ["opx"] }` — use **fresh sandbox\*** orgs for live gates; never point acceptance at live customer orgs.

---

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

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
