# Agent Packs & OpX — Developers

**Audience:** Authors packaging metadata + fixtures for an agent, and engineers running opx acceptance. 
**Twin:** [Builders version](../builders/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Packages:** `@x12i/memorix-opx-pack`, `@x12i/memorix-metadata`, `@x12i/memorix-metadata-runtime`, `@x12i/memorix-format`, `@x12i/memorix-service`. 
**Prerequisites:** [Metadata, agents & abstracts](../../05-metadata-agents-abstracts/developers/BOOK.md) · [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense product documentation. Deterministic fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central mental model** — a pack is versioned metadata + fixtures + a localhost source, not a runtime dependency for customer apps.
2. Learn the **opx-pack layout**, then the **harness** (`up` / `down` / `reset` / `accept`).
3. Add **custom kinds** only when built-in descriptor families are not enough.
4. Validate **V2 goldens** before claiming acceptance.
5. Labels used throughout:
 - **Stored** — installed metadata items; subject records written by pipelines
 - **Virtual / calculated** — effective metadata after inheritance; abstracts
 - **Operational** — harness runs, memory/pipeline ledgers during acceptance
6. Platform gate acceptance: fresh `sandbox*` + `agentIds: ["opx"]`. Never live/legacy customer orgs.

---

## The central mental model

An agent pack answers:

> **What vocabulary, sources, pipelines, and deterministic samples prove this agent works on Memorix?**

| Piece | Question it answers |
|---|---|
| `metadata/` | What agents, types, abstracts, relationships, views, mappings, pipelines exist? |
| `fixtures/` | What exact source bytes/JSON can we replay offline? |
| `opx-source/` | How do we serve those fixtures as a local REST source? |
| `scripts/` | How do we bring the source up, reset, accept, and tear down? |
| `examples/v2/` | What golden `memorix-record/2` shapes must stay valid? |

```text
Pack (declarative + fixtures)
 → explicit metadata install into sandbox*
 → Memory pull from localhost opx-source
 → Pipelines write subjects / materialize links
 → Explore / HTTP asserts composition + relationships
```

`@x12i/memorix-opx-pack` is the permanent **opx** acceptance pack for the platform narrative (employees, work-items, playbooks, activity-events) — not a production dependency for remote customer apps.

---

## 1. When to use the opx pack

| Audience | Decision |
|---|---|
| Local demo / platform acceptance | **Yes** — dedicated opx org + `agentIds: ["opx"]` |
| Production customer org | **No** as the acceptance target |
| Remote product runtime dependency | **No** — customers consume service APIs / their own packs |
| Authoring a new agent pack | **Yes** as a structural pattern to copy (not customer data to copy) |

Never point acceptance tooling at live customer orgs.

---

## 2. Pack layout

```text
memorix-opx-pack/
 metadata/
 manifest.json
 agents/opx.json
 agents/project-opx.json
 abstract-types.json
 abstract-bindings.json
 object-types.json
 relationship-definitions.json
 view-definitions.json
 write-and-source-mappings.json
 pipelines-and-sources.json
 fixtures/ # deterministic source data
 opx-source/server.mjs # local REST fixture (no internet)
 scripts/harness.mjs # up / down / reset / accept
 examples/v2/ # memorix-record/2 goldens
```

Diagram (same idea):

```text
pack/
 metadata/
 fixtures/
 opx-source/
 scripts/
 examples/v2/
```

### Manifest

`metadata/manifest.json` lists includes for agent `opx` (versioned). Install tooling resolves those files into installable metadata items.

Typical includes: parent agent `opx`, child `project-opx`, abstracts + bindings, object types, relationship definitions, views, write/source mappings, pipelines and sources.

### Subjects in the narrative

| Subject | Role in fixtures |
|---|---|
| Employee **Alex** | Stable `recordId` across snapshot / workflow / optional knowx |
| Work item **WI-100** | Prepare quarterly operations review |
| Playbook **PB-2** | Knowledge-category playbook content |
| Activity events | Event-category samples |
| Malformed / deleted items | Negative paths for quarantine / 404 checks |

---

## 3. Harness: up / down / reset / accept

```bash
cd memorix-opx-pack
npm install && npm test
node scripts/harness.mjs up # OPX_SOURCE_PORT default 5102
node scripts/harness.mjs reset # reset fixture control state
node scripts/harness.mjs accept # smoke: metadata files + source routes
node scripts/harness.mjs down
```

Prefer the monorepo stack when exercising Studio + service together:

```bash
node scripts/dev-stack.mjs
# includes opx-source on :5102 (even ports = APIs), stack-status :5103, /_live on APIs
```

| Command | Purpose |
|---|---|
| `up` | Start localhost `opx-source` (PID under `.run/`) |
| `down` | Stop opx-source via PID file |
| `reset` | POST fixture control reset; re-establish known source state |
| `accept` | Verify manifest files exist; hit key source routes; assert negative paths |

### What `accept` is (and is not)

**Is:** a deterministic smoke that the pack’s metadata files and fixture server behave.

**Is not:** a license to use live customer orgs; not a substitute for service-level gates on a fresh `sandbox*` with explicit metadata install + pipeline green.

Platform product acceptance always pairs pack smoke with:

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

and an explicit `/api/metadata/install` (or Studio install) into that org.

### Harness sketch in CI

```bash
node scripts/harness.mjs up
node scripts/harness.mjs accept
npx memorix-format validate-v2 examples/v2
node scripts/harness.mjs down
```

---

## 4. Author a new agent pack (phased)

Copy **structural patterns** from `memorix-opx-pack` — not customer payloads. Work in phases so every later id already exists. Three sides: **A vocabulary → B services (only if needed) → C Memory/pipeline**.

```text
your-pack/
  metadata/     # agents, types, abstracts, relationships, views, services, pipelines
  fixtures/     # deterministic JSON / files
  <source>/     # localhost server or recorded pages
  scripts/      # up/down/reset/accept
  examples/v2/  # goldens
```

| Phase | What | Why | Exit criteria |
|---|---|---|---|
| **1. Agent** | Declare agent id (+ optional `parentAgentId` / child of `opx`) | Named vocabulary scope; inheritance fills gaps | Agent appears in pack / Design after install |
| **2. Object / content types** | Concrete subjects + content they may wear (`raw`, `snapshots`, …) | Format freezes the envelope; metadata declares legal OT/CT | Effective metadata lists your types |
| **3. Abstracts + relationship definitions** | Virtual unions (optional); allowed link shapes | UI unions without fake DBs; definition before instances | Abstracts bind; relationship defs resolve |
| **4. Sources / mappings / views / writes** | Memory inputs; deterministic transforms; list/form shapes | Exact raw first; renames are mappings, not services | Source + mapping validate; views/writes present |
| **5. Services (only if needed)** | Custom code, remote I/O, or AI capability in `services[]` | Prefer mapping/Memory/relationships when enough | Service id in effective metadata; runtime `ServiceRef` bound |
| **6. Pipeline (+ optional schedule)** | Ordered steps that wire A/B; schedule is “when” | Orchestration last so every step references existing ids | Pipeline validates; steps reference known service/source ids |
| **7. Validate → install → prove** | `validate` → install on fresh `sandbox*` → Memory → Explore | Pack files are not live until install; data is separate | Effective metadata green; one subject composition + links |

Hard rules while authoring:

1. Keep connectors / sources **read-only** toward upstream systems.
2. Ship **V2 golden examples**; validate with `memorix-format validate-v2`.
3. Provide a **localhost fixture server** for air-gapped acceptance.
4. Secrets: never embed raw credentials; Memory uses `credentialRef` only.
5. Keep the permanent opx narrative non-cyber unless you are deliberately authoring a separate domain pack.

Deep dive: [Getting started — three sides](../../14-getting-started-and-tutorials/developers/BOOK.md) · [Building Services](../../07-services/developers/BOOK.md) · [Building Pipelines](../../08-pipelines/developers/BOOK.md).

---


## 5. Custom kinds in a pack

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

## 6. Golden V2 validation

OpX pack ships goldens under `examples/v2/` (snapshots, raw, workflow, analysis, decisions, lightweight-refs, …).

```bash
npx memorix-format validate-v2 examples/v2
```

Rules:

- Every golden must be `format: "memorix-record/2"`.
- No copied associated payloads (`V2-ASSOC-COPIED`).
- Discriminators present when required (`V2-DISCRIMINATOR`).
- Workflow / analysis / decisions siblings stay separate content types.
- Relationship **navigation** is not proven by fat goldens — use four-field links + engine verify in service gates.

Migration note: present → v2 belongs in book `13` / Format §§18–19. Pack authors ship **V2**, not present envelopes, as target truth.

---

## 7. Install into a fresh acceptance org

Prefer isolation helpers over inventing org ids by hand:

```bash
# generateSandboxOrgId / assertSafeSandboxOrgId from @x12i/memorix-service
ORG=$(node --input-type=module -e "import { generateSandboxOrgId } from '@x12i/memorix-service'; console.log(generateSandboxOrgId())")

H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")

curl -s "${H[@]}" -X POST "$SERVICE/api/metadata/install" \
  -H "content-type: application/json" \
  -d '{"packId":"opx","confirm":true}'

curl -s "${H[@]}" "$SERVICE/api/metadata/effective" | head

# Memory pull from opx-source (credentialRef per Memory contracts)
# Pipeline start → assert WI-100 composition + links
```

### Acceptance tooling rename

| Old | New |
|---|---|
| `sandbox*` org prefix | `sandbox*` |
| `G12_ORG_ID` | `SANDBOX_ORG_ID` |
| `generateG12OrgId` / `assertSafeG12OrgId` | `generateSandboxOrgId` / `assertSafeSandboxOrgId` |
| `test:live-g12` / `G12_LIVE_PIPELINE` | `test:live-sandbox` / `SANDBOX_LIVE_PIPELINE` |
| `scripts/phase*` gate runners | removed |
| Stack profile | `local-stack` (`node scripts/dev-stack.mjs`) |

Isolation sessions still pin `agentIds: ["opx"]`; only the org prefix and helper names changed.

Assertions for a full gate:

- [ ] Manifest files present; `harness accept` green
- [ ] `validate-v2` green on `examples/v2`
- [ ] Install with `confirm: true` into `sandbox*`
- [ ] Memory pull lands raw for employees / work-items / …
- [ ] Pipeline green; Explore/HTTP composition for `wi-100`
- [ ] Relationship verify for documented definitions
- [ ] Custom kinds (if any) visible via `/api/metadata/kinds` and **not** executed by pipelines
- [ ] No live customer org; agents `["opx"]`

---

## 8. Child agents and inheritance

OpX includes a child agent pattern (`project-opx`) so authors see inheritance:

```text
ops (parent vocabulary)
 └─ project-opx (overrides / extensions by kind+id)
```

Effective metadata for `agentIds: ["opx"]` vs `["opx","project-opx"]` differs. Acceptance docs must state which agent set is required. Singular `agentId` headers are rejected.

---

## 9. Decision tree

```text
Am I accepting platform behavior?
└─ Fresh sandbox* + agentIds ["opx"] + opx-pack fixtures

Am I shipping a customer runtime dependency on opx-pack?
└─ No — packs are for demo/acceptance/patterning

Do I need a new descriptor family?
├─ Memorix-native shape → object types / views / writes
└─ Client-owned UI descriptors → namespaced custom kind (store/resolve only)

Are goldens present-format?
└─ Migrate to V2 (book 13); validate-v2 before merge

Is opx-source required for air-gap?
└─ Yes — harness up + localhost routes; no internet scrape
```

---

## 10. Anti-patterns

| Anti-pattern | Why it fails | Do this instead |
|---|---|---|
| Accept on live customer orgs | Contaminates production | Fresh `sandbox*` |
| Copy customer PII into pack fixtures | Compliance + drift | Synthetic opx fixtures |
| Expect custom kinds to run pipelines | By design they don’t | Object types + pipeline steps |
| Ship present envelopes as goldens | Wrong target truth | `memorix-record/2` + validate-v2 |
| Embed secrets in fixtures | Leak risk | `credentialRef` only |
| Skip `confirm` on install | Accidental publish | Explicit confirm |
| Treat harness accept as full platform gate | Incomplete | + service install + pipeline + Explore asserts |
| Cyber narrative as permanent opx story | Violates product rules | Non-cyber opx subjects |

---

## 11. Tiny journey sketch

1. `harness up` → opx-source healthy on `:5102`.
2. `harness accept` → metadata files + WI-100 routes OK.
3. `validate-v2 examples/v2`.
4. Start service/Studio (`dev-stack`) with fresh `sandbox*`.
5. Explicit metadata install for `opx`.
6. Memory pull → pipeline → compose `wi-100` (Alex linked as defined).
7. `harness down` when finished.

---

## 12. Fixture server expectations (`opx-source`)

The localhost source is part of the pack’s acceptance surface. Typical routes exercised by `harness accept`:

| Route | Expectation |
|---|---|
| `GET /health` | Healthy before accept |
| `GET /employees` | List includes Alex-class fixtures |
| `GET /contractors` | Contractor samples for People union |
| `GET /work-items` | Includes WI-100; may include malformed items for quarantine paths |
| `GET /playbooks` | Playbook samples (e.g. PB-2) |
| `GET /activity-events` | Event-category samples |
| `GET /work-items/WI-100/context` | Context sibling source material |
| `GET /work-items/WI-DELETED` | **404** — deleted/missing negative path |
| `POST /_control/reset` | Deterministic reset used by `harness reset` |

Default listen: `127.0.0.1:5102` (`OPX_SOURCE_PORT` / `OPX_SOURCE_HOST`). Even ports are API-side in the monorepo port convention; Studio remains on an odd UI port. The fixture server uses `@x12i/core-service` for `/health`, `/_live`, correlation id, and zone port resolution.

Air-gapped rule: acceptance must not require downloading fixtures from the public internet at gate time.

---

## 13. Golden inventory (ops `examples/v2`)

Validate the directory, not a single file:

```bash
npx memorix-format validate-v2 examples/v2
```

Representative goldens (names may evolve; treat the directory as SoT):

| Golden | Teaches |
|---|---|
| `employees-snapshots.json` | Entity snapshot for Alex-class subjects |
| `employees-discovery.json` | Discovery discriminator pattern |
| `work-items-snapshots.json` | WI-100 snapshot |
| `work-items-raw.json` | Exact raw landing shape |
| `work-items-workflow.json` | Workflow sibling |
| `work-items-context.json` | Context sibling |
| `work-items-analysis.json` | Analysis discriminator |
| `work-items-decisions.json` | Decision discriminator |
| `work-items-snapshots-lifecycle.json` | Lifecycle on snapshots |
| `work-items-snapshots-lightweight-refs.json` | Compat lightweight refs (not authoritative store) |
| `work-items-relationships-candidate.json` | Non-authoritative format example only |
| `playbooks-knowledge.json` | Knowledge-category playbook |
| `activity-events-snapshots.json` | Event-category snapshot |

CI should fail the pack if any golden regresses `validate-v2`.

---

## 14. Mapping packs to Studio / HTTP

| Pack piece | Studio | HTTP |
|---|---|---|
| `metadata/*` | Design install | `/api/metadata/install` |
| Effective agents/types | Design browsers | `/api/metadata/effective` |
| Custom kinds | Design kinds | `/api/metadata/kinds` |
| `opx-source` | Operate → Memory source | Memory pull APIs |
| Pipelines in metadata | Design → Pipelines · Operate → Runs | `/api/pipelines/*` |
| `examples/v2` | (authoring) | `memorix-format validate-v2` |

Builders twin is the install checklist; this chapter is the authoring/acceptance contract.

---

## 15. Versioning and publish etiquette

### Authoring version (pack / npm)

1. Bump pack/`manifest` version when metadata semantics change.
2. Keep fixtures compatible with the declared pipeline/source ids or update both together.
3. Do not silently change primary identifiers for Alex / WI-100 in ways that break goldens and KnowX tutorials.
4. Publish/install into acceptance orgs first; only then promote to shared demo orgs your team owns.
5. Intelligence drafts that “improve” opx should be reviewed as **diffs against this pack**, not as silent replacements.

### Org pack versions (Magit, when enabled)

Separate from the authoring `manifest` / npm version: with durable Mongo, pack versioning is **on by default** (`METADATA_MAGIT=0` disables). The service can **save** org pack snapshots, **stage** proposals, list history, diff, restore, and **publish** multi-agent release sets via `/api/metadata/*`. **Save / stage ≠ install.** Install may stamp `magitCommit` on the install ledger (exposed as `lineage` on `GET /api/metadata/raw`). Checksum is content integrity; it is not the Magit commit id. Studio and remotes use HTTP only — never import `@x12i/magit`.

Depth: [Metadata — Pack versions](../../05-metadata-agents-abstracts/developers/BOOK.md#pack-versions-magit-phase-0-1). Operator runbook (provision / channels / tokens): [documentation/magit-typed-store-runbook.md](../../../documentation/magit-typed-store-runbook.md). Public use case (Memorix embeds Magit): [https://sdk-usecase.magit.x12i.com](https://sdk-usecase.magit.x12i.com).

---

## 16. Next

| Track | Link |
|---|---|
| Studio install checklist | [Builders twin](../builders/BOOK.md) |
| Metadata / custom kinds depth | [Metadata developers](../../05-metadata-agents-abstracts/developers/BOOK.md) |
| Pipelines consuming sources | [Pipelines developers](../../08-pipelines/developers/BOOK.md) |
| Memory pull contracts | [Relationships & Memory](../../06-relationships-and-memory/developers/BOOK.md) |
| Migrate present → v2 | [Migration & troubleshooting](../../13-migration-troubleshooting/developers/BOOK.md) |
| Intelligence vs pack baseline | [Intelligence developers](../../10-intelligence/developers/BOOK.md) |

---

## Appendix A — Layout cheat sheet

```text
pack/
 metadata/ # agents, OTs, abstracts, relationships, views, pipelines, mappings
 fixtures/ # deterministic source JSON
 opx-source/ # localhost REST server (default :5102)
 scripts/ # harness up/down/reset/accept
 examples/v2/ # memorix-record/2 goldens
```

See [diagrams/pack-layout.md](../diagrams/pack-layout.md).

Typical `metadata/manifest.json` includes:

- `agents/opx.json`, `agents/project-opx.json` (child example)
- `object-types.json`, `abstract-types.json`, `abstract-bindings.json`
- `relationship-definitions.json`, `view-definitions.json`
- `write-and-source-mappings.json`, `pipelines-and-sources.json`

## Appendix B — opx-source routes

```text
GET /health
GET /employees
GET /contractors
GET /work-items
GET /activity-events
GET /playbooks
GET /work-items/:id/context
```

Memory pulls use **`credentialRef` only** — never paste secrets into fixtures or pull bodies.

## Appendix C — Install / kinds HTTP

```http
POST /api/metadata/install
{"packId":"opx","confirm":true}

GET /api/metadata/effective
GET /api/metadata/kinds
GET /api/metadata/kinds/acme.ui-tabs
```

Custom kinds are **store/resolve only** — pipelines and the data plane do not execute them.

## Appendix D — Acceptance assertions

- [ ] Fresh `sandbox*` + `agentIds: ["opx"]`
- [ ] Explicit install with `confirm: true`
- [ ] opx-source healthy; Memory pull lands `*-raw`
- [ ] Pipelines write V2 subjects (`format === "memorix-record/2"`)
- [ ] No copied `associated*` payloads on authoritative content
- [ ] Composition shows siblings for WI-100 / Alex
- [ ] Relationship verify/rebuild — no ad-hoc link PUT (**405**)
- [ ] `npx memorix-format validate-v2 examples/v2` green
- [ ] No live AI required

## Appendix E — Glossary (this book)

| Term | Meaning |
|---|---|
| Pack | Versioned metadata + fixtures + acceptance helpers |
| Harness | `up` / `down` / `reset` / `accept` lifecycle scripts |
| Golden V2 | Checked-in `memorix-record/2` example that must validate |
| Custom kind | Namespaced metadata descriptor family — store/resolve only |
| Effective metadata | Resolved union for supplied `agentIds` after install |
| opx-source | Localhost fixture REST server for air-gapped pulls |

Full glossary: [_shared/glossary.md](../../_shared/glossary.md).

---

*End of Agent Packs & OpX — Developers.*
