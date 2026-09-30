# Author a new agent pack (phased)

> **Use case id:** `author-new-agent-pack`
> **Goal:** Add a child or domain agent with new object types and optional services — vocabulary first, pipeline last — then install on fresh sandbox*.
> **Audiences:** developers, builders
> **Tags:** agents, packs, object-types, services, getting-started

## Reading path

1. **Agent Packs & OpX** (developers) → chapters: `4-author-a-new-agent-pack-phased`, `7-install-into-a-fresh-acceptance-org`, `8-child-agents-and-inheritance`
1. **Getting Started & Tutorials** (developers) → chapters: `3-best-practice-three-sides-and-authoring-order`
1. **Agent Packs & OpX** (builders) → chapters: `4-author-a-new-agent-pack-phased`, `2-install-checklist-fresh-sandbox`

## From: Agent Packs & OpX — 4. Author a new agent pack (phased)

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

## From: Agent Packs & OpX — 7. Install into a fresh acceptance org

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

## From: Agent Packs & OpX — 8. Child agents and inheritance

OpX includes a child agent pattern (`project-opx`) so authors see inheritance:

```text
ops (parent vocabulary)
 └─ project-opx (overrides / extensions by kind+id)
```

Effective metadata for `agentIds: ["opx"]` vs `["opx","project-opx"]` differs. Acceptance docs must state which agent set is required. Singular `agentId` headers are rejected.

---

## From: Getting Started & Tutorials — 3. Best practice — three sides and authoring order

Build Memorix work in **three sides**. Order matters: every later piece must reference something that already exists.

| Side | What you author | Why it comes here |
|---|---|---|
| **A — Vocabulary** | Object/content types, abstracts + bindings, relationship **definitions** | Nouns first — engines and UIs need legal addresses |
| **B — Capabilities** | Services (only if mappings / Memory / relationships are not enough) | Verbs that need custom code, remote I/O, or AI |
| **C — Runtime** | Memorix data plane (`/api/data`), Memory, pipelines (+ optional schedule) | Ordered, retryable runs that wire A and B and persist through canonical ports |

### Authoring checklist (inside a pack)

1. **Scope** — org + agent in every call. *Why:* isolation + effective metadata resolution.
2. **Object / content types** — what subjects exist and what content they may wear. *Why:* format freezes the envelope; metadata declares legal OT/CT pairs.
3. **Sources** — where Memory pulls from (`credentialRef` only, never raw secrets). *Why:* exact provider bytes land before promotion.
4. **Abstracts + bindings** — optional unified views (People); virtual only. *Why:* UI unions without inventing abstract databases.
5. **Relationship definitions** — how subjects may link (four fields, never copied payloads). *Why:* definition first; instances later.
6. **Mappings / views / writes** — deterministic transforms and list shapes. *Why:* renames are mappings, not services.
7. **Services** — only for custom code, external calls, or AI jobs. *Why:* prefer a mapping for renames; services do not auto-persist.
8. **Pipeline** — ordered run: `memory-pull → map-normalize → validate → write-record → relationship discover/write → enrich/analyze`. *Why:* orchestration last so every step id already exists.
9. **Schedule** — optional trigger. *Why:* separate “when” from “what.”
10. **Validate → explicit install → Operate → Explore.** *Why:* proposals and pack files are not live until install; Explore proves the result.

Rule of thumb: **nouns (A) → verbs that need code (B) → ordered run (C).** Promotion is never automatic merely because raw exists.

Deep dive: [Building Pipelines](../../08-pipelines/developers/BOOK.md) · [Building Services](../../07-services/developers/BOOK.md) · [Author a new agent pack](../../11-agent-packs-and-opx/developers/BOOK.md).

---

## From: Agent Packs & OpX — 4. Author a new agent pack (phased)

When `opx` is not enough, author a child or domain pack in Design — copy **structure** from opx-pack, not customer data. Order matters:

| Phase | What you do in Design | Why | Done when |
|---|---|---|---|
| **1. Agent** | Create agent (or child of `opx`) | Vocabulary scope | Agent visible under Design → Agents |
| **2. Types** | Object + content types | Subjects before jobs | Types list shows your OT/CT |
| **3. Abstracts + relationships** | People-style unions; link definitions | Views and edges before runs | Bindings + defs present |
| **4. Sources / mappings / views** | Memory inputs; transforms; list shapes | Exact raw + deterministic renames | Sources and mappings validate |
| **5. Services** | Only if external/custom/AI needed | A rename is a mapping, not a service | Service listed; not required for every pack |
| **6. Pipeline + schedule** | Ordered steps last; schedule optional | Every step must reference existing ids | Pipeline saves without dangling refs |
| **7. Install → Operate → Explore** | Explicit install on fresh `sandbox*` | Pack files are not live until install | Explore shows composition + links |

Install still **does not** create subjects — Operate Memory/pipelines (or Explore writes) do.

Deep dive: [Getting started — three sides](../../14-getting-started-and-tutorials/builders/BOOK.md).

---

## From: Agent Packs & OpX — 2. Install checklist (fresh `sandbox*`)

Work top to bottom. Do not skip scope.

### A. Workspace

- [ ] Create / select a **fresh** `sandbox*` organization
- [ ] Scope bar agent = **`opx`** (or the documented agent set)
- [ ] You are **not** on a live customer org
- [ ] Service + Studio + opx-source are up (prefer `dev-stack`)

### B. Metadata install

- [ ] Design → metadata install / publish for the **opx** pack
- [ ] Confirmation step completed (explicit — not a silent side effect)
- [ ] (Optional) When pack versioning is enabled, **Save version** with a short message before install — history only; it does **not** make the pack live
- [ ] Effective agents/types refresh in Design
- [ ] (Optional) If the pack declares custom kinds, confirm they appear under kinds / effective metadata

### C. Memory

- [ ] Operate → Memory pull from **opx-source** (localhost fixture)
- [ ] Raw material landed for employees / work-items / playbooks / activity-events as documented
- [ ] No raw secrets pasted into forms — credential refs only if prompted

### D. Pipeline

- [ ] Operate → start the documented opx pipeline / schedule
- [ ] Attempts green (or failures opened with readable artifacts)
- [ ] Do not “fix” by inventing subjects outside the data plane

### E. Explore verification

- [ ] Open **WI-100** — composition siblings present (snapshot, workflow, …)
- [ ] Open **Alex** (employee) — snapshot healthy
- [ ] Traverse a relationship link — expansion shows current targets, not pasted neighbor blobs
- [ ] Unresolved targets (if any in the scenario) are visible as unresolved — not silently invented

### F. Optional intelligence

- [ ] If you run intelligence proposals, **review then install/reject** — proposals alone must not change types
- [ ] Prefer shipped opx pack for acceptance demos

---

## Also see

- **build-callable-service** (`build-callable-service`) — 
- **author-pipeline-e2e** (`author-pipeline-e2e`) — 
- **install-metadata-pack** (`install-metadata-pack`) — 

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
