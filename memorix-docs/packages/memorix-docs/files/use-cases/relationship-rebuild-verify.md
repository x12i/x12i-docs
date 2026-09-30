# Rebuild and verify relationship links

> **Use case id:** `relationship-rebuild-verify`
> **Goal:** Run discover / verify / rebuild / cleanup through the relationship engine.
> **Audiences:** developers
> **Tags:** relationships, opx

## Reading path

1. **Relationships & Memory** (developers) → chapters: `4-engine-lifecycle-discover-verify-rebuild-cleanup`, `6-opx-narrative-walkthrough`

## From: Relationships & Memory — 4. Engine lifecycle — discover / verify / rebuild / cleanup

The relationship engine owns a deliberate lifecycle. Product callers do **not** PUT/DELETE individual links.

### Responsibilities

1. **Compile** abstract relationship definitions → concrete binding plans.
2. **Discover** candidate links (bounded, non-Cartesian).
3. **Materialize** idempotent four-field links via the store.
4. **Verify** existing links against current definitions and subject content.
5. **Rebuild** a definition’s links when definitions or source evidence change.
6. **Cleanup** stale links for a definition according to policy.

Conceptual trusted call:

```ts
import { createRelationshipEngine } from "@x12i/memorix-relationships";

await engine.discoverAndMaterialize(scope, "people-assigned-to-work-items");
```

### HTTP surface

| Capability | Via |
|---|---|
| List definitions | `GET /api/relationships/definitions` (and related) |
| Verify / rebuild / query | `/api/relationships` operator routes |
| Ad-hoc link PUT/DELETE | **405** — forbidden for product callers |

There is:

- **No** public manual put/delete relationship API for product callers
- **No** auto-run on metadata change (installing a definition does not silently rewrite all links)
- **No** AI on the deterministic path

### Discover (bounded)

Discovery rules read evidence (often source fields on raw/snapshots) and resolve endpoints across concrete types that bind to the abstract sides.

Guarantees you should expect:

- Candidates are **bounded** — not “every person × every work item.”
- Unresolved targets are **first-class** (quarantined / reported), not silently invented.
- Repeated discover+materialize is **idempotent** for the same logical link (`relationshipId` is deterministic).

### Verify / rebuild / cleanup

| Operation | Intent |
|---|---|
| Verify | Compare materialized links to what discovery would produce now; report drift |
| Rebuild | Re-run discover+materialize for one definition; reconcile store |
| Cleanup | Remove stale links for one definition per policy |

Always operate **one definition at a time** unless a higher-level pipeline explicitly sequences multiple definitions.

### Pipeline pairing (ops)

The opx pack includes an explicit relationship pipeline pattern:

```text
relationship-discover → relationship-write → relationship-verify
```

Pipelines **invoke** the engine; they do not become a second link writer.

---

## From: Relationships & Memory — 6. Opx narrative walkthrough

### Scope

```http
x-memorix-org-id: sandbox7
x-memorix-agent-ids: opx
```

### Happy path

1. **Metadata installed** for `opx` (sources, object types, relationship definitions).
2. **Memory knowledge pull** from `opx-source` using `credentialRef` → `employees-raw`, `work-items-raw`, …
3. **Pipeline promote** → snapshots for Alex, WI-100, PB-2, …
4. **Relationship discover/materialize** for `people-assigned-to-work-items` (and others as needed).
5. **Verify** the definition — no unexpected drift.
6. **Read** WI-100 or Alex with `relationships.include: true` — navigation only, no copied payloads.
7. If a target is missing, Explore shows **unresolved** — fix data or rebuild; do not hand-edit links.

### Integrator checklist

- [ ] Source uses `credentialRef`, not pasted secrets
- [ ] `*-raw` exists before you expect snapshots
- [ ] Snapshots exist on both sides before you expect links
- [ ] Relationship definition installed for the agent
- [ ] Links created via discover/materialize or Operate verify/rebuild — never ad-hoc PUT
- [ ] Expansion shows four-field navigation; unresolved list explained or empty
- [ ] No `associated*` blobs on subject records

### Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| 405 on link PUT/DELETE | Calling forbidden ad-hoc API | Use verify/rebuild/query only |
| Empty links after promote | Discovery not run / wrong definition id | Run discover+materialize for that definition |
| Unresolved targets | Missing subject content or bad source ids | Seed/fix data; rebuild |
| Cartesian explosion fear | Misread discovery | Confirm bounded rules; report if unbounded |
| Secrets in quarantine | Credential misuse | Switch to `credentialRef` |

Tutorial companion: [documentation/tutorials/05-relationships.md](../../../documentation/tutorials/05-relationships.md).

---

## Also see

- **Agent Packs & OpX** (`11-agent-packs-and-opx`) — Pack layout, harness, sandbox* acceptance, custom kinds, golden V2 validation.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
