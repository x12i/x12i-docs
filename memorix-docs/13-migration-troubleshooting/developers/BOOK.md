# Migration & Troubleshooting — Developers

**Audience:** Engineers migrating present → `memorix-record/2` and debugging runtime failures. 
**Twin:** [Builders checklist](../builders/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Packages:** `@x12i/memorix-format`, `@x12i/memorix-service`, `@x12i/memorix-data`, `@x12i/memorix-relationships`, `@x12i/memorix-opx-pack`. 
**Prerequisites:** [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md) §§18–19 · [Data access](../../04-data-access-patterns/developers/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense product documentation. Deterministic fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central mental model** — present is migration input; V2 is target truth.
2. Run **migrate → validate** before writing migrated records.
3. Use the **failure matrix** as a lookup when HTTP/runtime misbehaves.
4. Labels used throughout:
 - **Stored** — V2 subject content and four-field relationship links
 - **Virtual / calculated** — composition, expansion, abstracts, unresolved target status
 - **Operational** — run ledgers, artifacts, quarantine (not subject snapshots)
5. Rehearse only on fresh `sandbox*` orgs. Never migrate experiments on live/legacy customer orgs.

---

## The central mental model

Migration answers:

> **How do I turn a present/V1-shaped document into a clean `memorix-record/2` envelope without bringing copied association payloads with me?**

Troubleshooting answers:

> **Which layer failed — scope, revision, relationships, durability, abstracts, intelligence, or discriminators — and what is the corrective write path?**

```text
present.json
 → migrate-to-v2
 → { v2, extractedRelationships, warnings }
 → validate-v2
 → (separate step) persist v2 via data plane
 → (separate step) materialize links via relationship engine
```

```mermaid
flowchart LR
 Present[present.json] --> Migrate[migrate-to-v2]
 Migrate --> V2[v2 record]
 Migrate --> Rel[extractedRelationships]
 Migrate --> Warn[warnings]
 V2 --> Validate[validate-v2]
```

Authoritative navigation after migration is the **central relationships collection** (four-field links) — not nested `associated*` payloads on snapshots.

---

## 1. Present → memorix-record/2

### CLI

```bash
npx memorix-format migrate-to-v2 ./present.json \
 --object-type=work-items \
 --content-type=snapshots \
 --data-category=entity \
 --issuer=opx-source
```

### Library

`migratePresentToV2(present, options) → { ok, v2, extractedRelationships, warnings }`

| Output | Meaning |
|---|---|
| `v2` | Clean V2 envelope — **no** copied associated payloads |
| `extractedRelationships` | Out-of-band candidates — **not** auto-persisted |
| `warnings` | Timestamp defaults, dropped roots, quarantine notes, … |
| `ok` | A V2 envelope was produced (may still need validate + link materialization) |

Always:

```bash
npx memorix-format validate-v2 ./out-v2.json
# or validateMemorixRecordV2(result.v2)
```

### Behavior highlights (Format §§18–19)

- Copied related payload removed (`droppedPayloadKeys` on extracted candidates).
- Resolvable `recordId` links preserved out-of-band (`mapped` / pending metadata).
- Unresolvable associations quarantined or dropped with status — not silently invented as subjects.
- `_extIdentifier` → primary identifier (`kind` + `value`).
- Missing timestamps default with warnings.
- Subject `_graphRuns` / similar dropped (ops ledgers own history).
- Present format remains **migration input**, not target truth.

Optional map when you know definition ids:

```ts
associatedPropertyMap: {
 associatedPeople: "people-assigned-to-work-items",
}
```

---

## 2. `associated*` rejection (what V2 forbids)

### Present world (legacy)

Root buckets like `associatedPeople` often held **copied** related records (names, titles, nested `.data`). That caused staleness and unsafe writes.

### V2 / production writer world

| Shape | Format validate | Production writer |
|---|---|---|
| Copied payloads under `associated*` | **Reject** (`V2-ASSOC-COPIED`) | Reject (`WRITE_G4_*`) |
| Lightweight refs only (`relationshipDefinitionId` + `recordId`) | May be format-valid (Option A / migration compat) | **Not** authoritative storage — prefer central links |
| Four-field relationship link in category store | N/A (separate collection) | **Authoritative** navigation |

```json
// BAD — copied payload (rejected)
{
 "associatedPeople": [
 {
 "recordId": "employee-10",
 "title": "Alex",
 "data": { "email": "alex@example.com" }
 }
 ]
}
```

```json
// GOOD — central link (conceptual)
{
 "relationshipId": "…deterministic…",
 "relationshipDefinitionId": "people-assigned-to-work-items",
 "fromRecordId": "wi-100",
 "toRecordId": "employee-10"
}
```

Migration extracts candidates **out-of-band**. You must still run relationship discover/verify/rebuild (or pipeline relationship-write) to persist links. Do not paste candidates back onto the V2 snapshot as fat `associated*`.

---

## 3. Validation error categories (quick)

From Format §18 — plain-language map:

| Code / situation | Fix direction |
|---|---|
| `V2-FORMAT` | `"format": "memorix-record/2"` |
| `V2-ROOT` | Move unknown roots into `.data` or drop |
| `V2-RECORD-ID` / `V2-CONCEPT-TITLE` / `V2-STATE` | Complete envelope |
| Directory conflicts | New subject → new `recordId` |
| `V2-DISCRIMINATOR` | Supply discriminator or metadata default |
| `WRITE_DISCRIMINATOR_IMMUTABLE` | remove + add new instance |
| `V2-ASSOC-COPIED` | Strip copies; use relationship engine |
| `WRITE_STALE_REVISION` | Re-read; retry exact revision |
| `WRITE_G4_ASSOCIATED_ROOT` / `WRITE_G4_COPIED_PAYLOAD` | Central relationships collection |
| Abstract write errors | `patchAbstract` / reverse maps — never invent abstract collections |

---

## 4. Failure matrix (runtime HTTP)

Use this as the first lookup when demos break.

### 409 — stale revision / conflict

| Likely cause | Fix |
|---|---|
| Concurrent edit; wrong `expectedRevision` | Re-GET content; merge; retry with current revision |
| Workflow PUT with stale revision | Same — Studio shows stale conflict UI |

```bash
# pattern
curl -s "${H[@]}" "$SERVICE/api/data/content?objectType=work-items&contentType=workflow&id=wi-100"
# note revision → PUT /api/workflow with expectedRevision
```

### 405 — relationship link mutation

| Likely cause | Fix |
|---|---|
| Ad-hoc PUT/DELETE on links | Use `/api/relationships` verify / rebuild / discover |
| Host treating links like ordinary documents | Relationship engine only |

### 503 — durable routes unavailable

| Likely cause | Fix |
|---|---|
| Prod/durable mode without Mongo | Set `MEMORIX_SERVICE_MODE=prod` + `MONGO_URI` |
| Service down | Check `/health`; restart `dev-stack` |
| Port already in use / AirPlay conflict | Avoid **5000/7000**; stay in zone **5100–5119**; see `@x12i/ports-manager` `port-map.json` avoid list (`npx x12i-ports avoid`) |

### Unresolved relationships

| Likely cause | Fix |
|---|---|
| Target subject/content missing | Write targets first; or rebuild definition after targets exist |
| Wrong definition / candidate set | Discover/rebuild for the definition id |
| Expansion shows `targetStatus: "unresolved"` | **Expected** calculated signal — do not invent fake targets |

### Abstract write error

| Likely cause | Fix |
|---|---|
| Treating abstract type as a write collection | Write concrete object types |
| Non-reversible abstract property | Adjust bindings / use concrete path |
| Multi-target ambiguity | Disambiguate concrete type / id |

### Intelligence “did nothing”

| Likely cause | Fix |
|---|---|
| Expecting auto-install | Explicit `/api/metadata/install` or Studio install |
| Insufficient evidence | Gather fixtures; do not force install |
| Wrong org/agent | Fresh `sandbox*` + `opx` |

### Discriminator failures

| Likely cause | Fix |
|---|---|
| Missing `data.analysisType` (etc.) when required | Supply value or profile default |
| Changing immutable discriminator in place | remove old instance + add new |

### Scope / headers

| Symptom | Fix |
|---|---|
| 400 on `agentId` | Use plural `x-memorix-agent-ids` |
| Empty / wrong types | Install pack; fix agent set |
| Wrong tenant data | Fix `x-memorix-org-id` |

### Memory / pipelines

| Symptom | Fix |
|---|---|
| Secret rejected | Pass `credentialRef` only |
| Raw present, no snapshots | Check pipeline runs & artifacts |
| Quarantine growing | Inspect mapping / provider shape |

### Stack / networking

| Symptom | Fix |
|---|---|
| Studio loads, API fails | Service `:5100/health`; proxy target |
| Port in use | Change `MEMORIX_*_PORT` (even=API, odd=UI) |

---

## 5. Isolation & acceptance orgs

| Rule | Detail |
|---|---|
| Acceptance org | Fresh `sandbox*` only |
| Agents | `["opx"]` via plural header |
| Databases | Touch only ledgered acceptance DBs for gates |
| Forbidden | Live/legacy customer org names as acceptance targets |
| Rollback mindset | Prefer re-run from fixtures over hand-editing Mongo |
| Hash rehearsals | Canonical hash compares — re-migrate + re-validate |

### Acceptance tooling rename

| Old | New |
|---|---|
| `g12ops*` | `sandbox*` |
| `G12_ORG_ID` | `SANDBOX_ORG_ID` |
| `generateG12OrgId` / `assertSafeG12OrgId` | `generateSandboxOrgId` / `assertSafeSandboxOrgId` |
| `test:live-g12` / `G12_LIVE_PIPELINE` | `test:live-sandbox` / `SANDBOX_LIVE_PIPELINE` |
| `scripts/phase*` gate runners | removed |
| Stack profile | `local-stack` |

```bash
# Prefer isolation helpers from @x12i/memorix-service
ORG=$(node --input-type=module -e "import { generateSandboxOrgId } from '@x12i/memorix-service'; console.log(generateSandboxOrgId())")
H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")
```

If a script hard-codes a legacy customer org for “convenience,” change it before the gate. Product ebooks and acceptance must not instruct engineers to use those orgs.

Studio e2e and live pipeline gates expect `SANDBOX_ORG_ID` (must match `sandbox*`).

---

## 6. Ops narrative migration drill (WI-100)

1. Take a present-shaped work-item snapshot fixture (local file).
2. `migrate-to-v2` with `--object-type=work-items --content-type=snapshots --data-category=entity`.
3. Confirm `v2` has no copied `associated*` payloads.
4. Inspect `extractedRelationships` — map definition ids where known.
5. `validate-v2` on `v2`.
6. Install opx metadata on fresh `sandbox*`.
7. Write `v2` through `/api/data` (absent / exact revision preconditions).
8. Materialize links via relationship discover/verify (or pipeline).
9. Compose `wi-100` — siblings only; expansion for Alex without nested copies.
10. Force a stale workflow PUT → expect **409**.

Assertions:

- [ ] `format === "memorix-record/2"`
- [ ] No `V2-ASSOC-COPIED`
- [ ] Links are four fields; expansion virtual
- [ ] Stale revision → 409
- [ ] Org `sandbox*`; agents `["opx"]`
- [ ] No direct Mongo domain writes

---

## 7. Rollback and repair strategies

| Problem | Prefer |
|---|---|
| Bad migrated batch | Re-run migrate + validate from present inputs; rewrite via data plane |
| Bad links | Relationship rebuild/cleanup for definition — not manual link JSON surgery |
| Bad metadata install | Install known-good opx pack version into a **new** `sandbox*`; compare |
| Quarantine pile-up | Fix mapping; replay Memory/pipeline from fixtures |
| Temptation to “fix Mongo” | Stop — violates mutation hard rule |

Operational history (pipeline attempts, memory pulls) lives in operational ledgers — do not stuff run history back into subject snapshots during repair.

---

## 8. Embedding migration in host tooling

```ts
import { migratePresentToV2, validateMemorixRecordV2 } from "@x12i/memorix-format";

function migrateOne(present: unknown, opts: {
 objectType: string;
 contentType: string;
 dataCategory: "entity" | "event" | "knowledge";
 issuer?: string;
 associatedPropertyMap?: Record<string, string>;
}) {
 const result = migratePresentToV2(present, opts);
 if (!result.ok) throw new Error("migrate failed");
 const v = validateMemorixRecordV2(result.v2);
 if (!v.ok) throw new Error(JSON.stringify(v.errors));
 return result; // caller persists v2 + handles extractedRelationships separately
}
```

Never auto-persist `extractedRelationships` onto the V2 document as `associated*`. Hand them to the relationship engine with explicit definition ids.

---

## 9. Decision tree

```text
Do I still have present envelopes in the wild?
└─ migrate-to-v2 → validate-v2 → write V2 via data plane

Do I see associated* with titles/data blobs?
└─ Reject / strip — extract links out-of-band

HTTP 409?
└─ Re-read revision → retry

HTTP 405 on links?
└─ Relationship verify/rebuild — not ad-hoc CRUD

HTTP 503 on durable routes?
└─ Mongo/prod mode configuration

Unresolved expansion?
└─ Missing target content or rebuild — do not invent subjects

Abstract write failed?
└─ Concrete objectType + reverse maps

Intelligence did nothing?
└─ Explicit metadata install

Wrong types / empty Studio?
└─ Scope headers + pack install
```

---

## 10. Anti-patterns

| Anti-pattern | Why it fails | Do this instead |
|---|---|---|
| Treat present as target truth | Divergent platform | V2 only after migrate |
| Re-attach fat `associated*` after migrate | Fails validate / G4 writers | Central four-field links |
| Auto-persist extractedRelationships onto snapshots | Wrong store | Relationship engine |
| Hand-edit Mongo to “unblock” | Breaks hard rules | Data plane + rebuild |
| Accept on live customer orgs | Contamination | Fresh `sandbox*` |
| Ignore warnings from migrate | Silent identifier/timestamp debt | Review warnings before write |
| Collapse unresolved into fake targets | Lies in Explore | Keep unresolved status |
| One-shot “migrate and install intelligence” | Mixes layers | Separate migrate, write, propose, install |

---

## 11. Escalate packet (for humans / builders)

When filing or receiving a failure, require:

| Field | Example |
|---|---|
| Org id | `sandboxab12cd` |
| Agent ids | `["opx"]` |
| Subject / content | `wi-100` / `workflow` |
| Revision observed | `3` |
| Route + status | `PUT /api/workflow` → `409` |
| Run / attempt id | pipeline attempt uuid |
| Artifact ref | failure artifact id |
| Fixture mode | deterministic opx-source: yes/no |
| Screenshot | scope bar + error |

Builders twin turns this into a Studio quick-check list.

---

## 12. Associated* migration table (detail)

| Input | V2 record | `extractedRelationships` |
|---|---|---|
| Item with `recordId` (+ copied fields) | `associated*` removed | status `mapped` or `pending-metadata-resolution`; `droppedPayloadKeys` lists copies |
| Item without target `recordId` | removed | `quarantined-missing-recordId` |
| Non-array `associated*` | removed | warning; skipped |

Copied payload is **never** written onto V2. Resolvable links are **never** silently discarded — they leave as out-of-band candidates.

Success vs failure:

- Migration can succeed **with warnings** when a V2 envelope is produced (`ok: true`) even if relationships are pending/quarantined.
- Callers must still `validateMemorixRecordV2(result.v2)`.
- Migration does not throw merely because an association target is missing; it quarantines.

Gate G4 reminder: authoritative physical relationship storage is the centralized org-prefixed per-category `relationships` collection — not Option A roots on snapshots.

---

## 13. End-to-end repair playbooks

### Playbook A — Stale workflow edit (409)

1. `GET /api/workflow?id=wi-100` (or data content read).
2. Diff operator intent against `record.data`.
3. `PUT /api/workflow` with `expectedRevision` = current.
4. If 409 again, another writer won — loop once; then escalate with both revisions.

### Playbook B — Missing links after migrate

1. Confirm V2 subjects for endpoints exist (`employee-10`, `wi-100`).
2. Map extracted candidates → `relationshipDefinitionId` values installed in opx metadata.
3. `POST /api/relationships/discover` (bounded) and/or pipeline `relationship-write`.
4. `POST /api/relationships/verify` for the definition.
5. Expand in compose/query — unresolved targets stay visible if still missing.

### Playbook C — Abstract write confusion

1. Confirm the abstract type is virtual (People).
2. Choose concrete `objectType` (`employees` / `contractors`) or use documented reverse-map patch APIs.
3. Never create an abstract collection or abstract `recordId`.

### Playbook D — Intelligence silence

1. Confirm proposal artifact exists (Design / `/api/intelligence/proposals`).
2. Confirm effective metadata hash unchanged after propose (expected).
3. Explicit install with confirm — or reject.
4. Re-check `/api/metadata/effective`.

### Playbook E — 503 on durable routes

1. `GET /health`.
2. Check `MEMORIX_SERVICE_MODE` and `MONGO_URI` for durable/prod.
3. Restart `dev-stack` / service; re-try the same scoped call.

---

## 14. Sample migrate CLI session

```bash
# 1) migrate
npx memorix-format migrate-to-v2 ./fixtures/present-wi-100.json \
 --object-type=work-items \
 --content-type=snapshots \
 --data-category=entity \
 --issuer=opx-source \
 > ./out/migrate-wi-100.json

# 2) extract v2 document from tool output (shape depends on CLI pretty-print)
# validate the v2 object:
npx memorix-format validate-v2 ./out/wi-100-v2.json

# 3) write via service into fresh org
ORG=sandboxmig01
H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")
curl -s "${H[@]}" -X POST "$SERVICE/api/metadata/install" \
 -H "content-type: application/json" \
 -d '{"packId":"opx","confirm":true}'
curl -s "${H[@]}" -X PUT "$SERVICE/api/data/content" \
 -H "content-type: application/json" \
 -d @./out/wi-100-write-body.json
```

Do not skip validate. Do not write present envelopes to the data plane as if they were V2.

---

## 15. Next

| Track | Link |
|---|---|
| Studio quick checks | [Builders twin](../builders/BOOK.md) |
| Format validation depth | [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md) §§18–19 |
| Relationship engine | [Relationships & Memory](../../06-relationships-and-memory/developers/BOOK.md) |
| Workflow 409 UX | [Workflow & Studio](../../09-workflow-and-studio/developers/BOOK.md) |
| OpX pack goldens | [Agent packs](../../11-agent-packs-and-opx/developers/BOOK.md) |
| Intelligence install gate | [Intelligence](../../10-intelligence/developers/BOOK.md) |

---

*End of Migration & Troubleshooting — Developers.*
