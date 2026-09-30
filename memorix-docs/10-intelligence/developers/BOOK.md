# Structural Intelligence — Developers

**Audience:** Engineers integrating structural profiling and evidence-backed metadata proposals. 
**Twin:** [Builders version](../builders/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Packages:** `@x12i/memorix-intelligence`, `@x12i/memorix-service`, `@x12i/memorix-metadata-runtime`, `@x12i/memorix-opx-pack`. 
**Prerequisites:** [Metadata, agents & abstracts](../../05-metadata-agents-abstracts/developers/BOOK.md) · [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense product documentation. Deterministic fixtures first — **no live AI required** for acceptance.

---

## How to read this guide

1. Start with the **central mental model** — intelligence suggests; humans (or explicit APIs) install.
2. Internalize **owns vs does-not-own** before calling any API.
3. Walk **profile → propose → human install** in order; do not skip the human gate.
4. Labels used throughout:
 - **Stored** — installed metadata after explicit install/publish; ordinary subject records elsewhere
 - **Virtual / calculated** — structural profiles, proposal diffs, compare/export drafts
 - **Operational** — intelligence run ledgers / proposal artifacts (not subject content)
5. Always drill in a fresh `sandbox*` org with `agentIds: ["opx"]`.

---

## The central mental model

Structural intelligence answers:

> **Given sample records (and optional AI hints), what metadata changes are *evidenced* — and which must a human still approve?**

| Stage | Question it answers | Mutates live metadata? |
|---|---|---|
| Profile | What structure / cardinality / overlap do we see? | No |
| Propose | What typed suggestions follow from that evidence? | No |
| Compare / export | How does a draft differ from an approved pack? | No |
| Human review | Is the evidence strong enough? | No |
| Install / publish | Make definitions effective for this org | **Yes** (metadata-runtime / `/api/metadata`) |

```mermaid
flowchart LR
 Profile[profile] --> Propose[proposal]
 Propose --> Human[human review]
 Human --> Install[metadata install]
```

Hard product rule: **intelligence never auto-installs / auto-publishes metadata.** Deterministic fixtures are enough for acceptance; live AI is optional and untrusted until validation + human install.

---

## 1. Package boundary

**Package:** `@x12i/memorix-intelligence`

### Owns

- Structural profiles (paths, types, null vs missing, uniqueness, cardinality, overlap)
- Evidence-backed suggestions (object/content types, abstracts, mappings, relationships, views, pipeline stubs)
- Insufficient-evidence and rejected-by-validation outcomes
- Proposal compare / export against approved packs
- Optional AI adapter behind **one** boundary (candidates remain untrusted)

### Does not own

| Concern | Owner |
|---|---|
| Metadata install / publish | `@x12i/memorix-metadata-runtime` / `/api/metadata/*` |
| Record or relationship writes | Data plane / relationship engine |
| Pipeline execution | Pipeline runtime / `/api/pipelines` |
| Connectors / Memory pulls | Memory |
| Studio / HTTP façade | `@x12i/memorix-service` routes that *call* this package |

### When to install which package

| You are… | Prefer |
|---|---|
| Remote host app | HTTP `/api/intelligence/*` only |
| Trusted platform embedding profiling in-process | `@x12i/memorix-intelligence` |
| Applying a proposal | `/api/metadata/install` or `/api/metadata/publish` — **not** an intelligence route |

```ts
import { profileRecords, createProposal } from "@x12i/memorix-intelligence";

const profile = profileRecords(records, {
 scope: { orgId: "sandbox…", agentIds: ["opx"] },
 label: "employees",
});
```

---

## 2. Deterministic profile first

Profiling is **structural and deterministic**. Feed it sample records (fixtures or bounded reads) and get evidence — not vibes.

What a profile typically reports:

| Signal | Why it matters |
|---|---|
| Paths & value types | Candidate field maps / content shapes |
| Null vs missing | Optional vs required / mapping quirks |
| Uniqueness | Identifier / key candidates |
| Cardinality | One-vs-many content / relationship hints |
| Overlap across samples | Abstract union / shared shape candidates |

Air-gapped rule: heuristics must work with **no model credentials**. If AI is unavailable, profiling and proposal scaffolding still run; AI-only enrichment is skipped or marked insufficient.

### HTTP — profile

```http
POST /api/intelligence/profile
x-memorix-org-id: sandbox…
x-memorix-agent-ids: opx
content-type: application/json
```

Body (conceptual): scoped sample set + label (e.g. `employees`, `work-items`). Response: structural profile artifact — **not** an install.

Acceptance orgs: fresh `sandbox*` only — never live customer orgs as profiling playgrounds that might leak into install habits.

---

## 3. Propose from evidence

A proposal is a **draft metadata pack fragment** (or diff) tied to profile evidence. Outcomes you must handle:

| Outcome | Meaning | Next step |
|---|---|---|
| Evidence-backed suggestion | Enough structure to propose types/maps/… | Human review |
| Insufficient evidence | Samples too thin / conflicting | Gather more fixtures; do not install |
| Rejected by validation | Draft fails metadata/format rules | Fix samples or proposal rules; do not install |

```ts
const proposal = createProposal(profile, {
 scope: { orgId: "sandbox…", agentIds: ["opx"] },
 basePackId: "opx", // compare against approved opx when relevant
});
```

### HTTP — proposals & helpers

| Route | Role |
|---|---|
| `POST /api/intelligence/suggest/people` | Focused people/abstract-oriented suggestions |
| `POST /api/intelligence/proposals` | Create / list proposal artifacts |
| `POST /api/intelligence/compare` | Diff draft vs approved pack |
| `POST /api/intelligence/export-draft` | Export a draft for review / offline inspect |

None of these routes install metadata. If a host “Apply” button skips `/api/metadata/install` with `confirm: true` (or Studio’s explicit install), it is a product bug.

---

## 4. Human install (the only write path)

After review:

```bash
ORG=sandboxintel01
H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")

# Review proposal in Studio Design or via compare/export
curl -s "${H[@]}" -X POST "$SERVICE/api/intelligence/compare" \
 -H "content-type: application/json" \
 -d '{"proposalId":"…","againstPackId":"opx"}'

# Explicit install — separate family
curl -s "${H[@]}" -X POST "$SERVICE/api/metadata/install" \
 -H "content-type: application/json" \
 -d '{"packId":"opx","confirm":true}'
```

Rules:

1. **Never** auto-install on proposal create.
2. **Never** treat AI confidence as permission to publish.
3. Prefer installing into a fresh `sandbox*` first; promote only after acceptance.
4. Reject thin proposals — insufficient evidence is a successful, honest outcome.

Studio path: Design → intelligence proposal → review evidence → **Install / publish** deliberately (builders twin).

---

## 5. Optional AI adapter (untrusted)

AI may propose additional candidates behind one adapter:

```text
deterministic profile
 → (optional) AI candidates
 → validation / schema checks
 → proposal artifact
 → human install gate
```

| Rule | Detail |
|---|---|
| Air-gapped acceptance | Must pass without model credentials |
| Trust | AI output is untrusted until validation + human install |
| Secrets | No provider keys in fixtures; use credential refs if a service calls out |
| Failure mode | Missing AI → heuristics-only proposal or insufficient-evidence |

Do not require live AI in CI gates or opx-pack acceptance.

---

## 6. Ops narrative drill (employees / WI-100)

Deterministic path using opx fixtures:

1. Fresh `sandbox*` + `agentIds: ["opx"]`.
2. Install baseline opx pack (explicit).
3. Pull or load fixture employee / work-item samples (Memory or static JSON).
4. `POST /api/intelligence/profile` labeled `employees` (and/or `work-items`).
5. Create proposal; `compare` against approved `opx`.
6. In Studio (or HTTP), **reject** anything thin; **install** only after evidence review.
7. Re-resolve `/api/metadata/effective` — only then should new types/views appear.

Assertions:

- [ ] Profile works with AI disabled / no credentials
- [ ] Proposal create does not change effective metadata
- [ ] Install requires explicit confirm
- [ ] Rejected / insufficient-evidence paths are first-class
- [ ] Org is `sandbox*`; no live customer org

---

## 7. Embedding intelligence in a host

```ts
async function profile(scope: { orgId: string; agentIds: string[] }, samples: unknown[]) {
 const res = await fetch(`${serviceBase}/api/intelligence/profile`, {
 method: "POST",
 headers: {
 "x-memorix-org-id": scope.orgId,
 "x-memorix-agent-ids": scope.agentIds.join(","),
 "content-type": "application/json",
 },
 body: JSON.stringify({ label: "employees", records: samples }),
 });
 if (!res.ok) throw new Error(`profile ${res.status}`);
 return res.json();
}

// Separate function — never call from profile() automatically
async function installPack(scope: { orgId: string; agentIds: string[] }, packId: string) {
 const res = await fetch(`${serviceBase}/api/metadata/install`, {
 method: "POST",
 headers: {
 "x-memorix-org-id": scope.orgId,
 "x-memorix-agent-ids": scope.agentIds.join(","),
 "content-type": "application/json",
 },
 body: JSON.stringify({ packId, confirm: true }),
 });
 if (!res.ok) throw new Error(`install ${res.status}`);
 return res.json();
}
```

UI requirement: the control that installs must be a distinct, confirmed action — not a side effect of “Generate proposal.”

---

## 8. Evidence model (what proposals must carry)

A proposal without evidence is marketing copy. Platform proposals should be inspectable:

| Evidence class | Example | Install implication |
|---|---|---|
| Path frequency | `$.email` present in 98% of employee samples | Strong field candidate |
| Type stability | `priority` always string enum-like | Mapping / content schema hint |
| Null vs missing | `managerId` sometimes absent key vs null | Optional vs nullable semantics |
| Uniqueness | `employeeId` unique across samples | Identifier / primary key hint |
| Cardinality | many analyses per work-item | Discriminator / multi-instance content |
| Overlap | employees ∩ contractors share name/email paths | Abstract `People` binding candidate |
| Insufficient | &lt; N samples or conflicting shapes | **Do not install** — gather fixtures |
| Validation reject | Draft violates metadata contracts | **Do not install** — fix generator |

AI narrative text (“this looks like a person”) is **not** evidence. Structural counters are.

When comparing against the approved opx pack, treat the pack as the **baseline truth** for acceptance. Proposals that invent cyber/vuln vocabulary into the permanent opx narrative should be rejected even if structurally clever.

---

## 9. Compare and export drafts

### Compare

`POST /api/intelligence/compare` answers: *what would change if we installed this draft relative to pack X?*

Use it to:

- Bound review to a diff (types added/changed, bindings, relationship defs, views)
- Spot accidental deletions or renames
- Produce an audit artifact for acceptance ledgers

### Export

`POST /api/intelligence/export-draft` produces a reviewable pack fragment (JSON) for:

- Offline review / PR attachment
- Re-validation with metadata tooling
- Hand-editing **before** install (still requires explicit install afterward)

Exported drafts are not live. Installing a modified export is still a metadata-runtime / `/api/metadata` concern.

---

## 10. People-oriented suggestions

`POST /api/intelligence/suggest/people` is a focused helper for abstract-union style suggestions (employees + contractors → People-like projections). It still:

- returns suggestions / drafts only,
- does not write abstracts into the org,
- must be followed by human review + explicit install of whatever pack fragment you accept.

Do not special-case “people” as an abstract collection. Abstracts remain **virtual** after install (book `05` / Format hard rules).

---

## 11. Failure modes developers must surface

| Symptom | Likely cause | Correct handling |
|---|---|---|
| “Intelligence did nothing” | Expecting auto-install | Document explicit install step |
| Proposal empty | Thin samples / wrong label | Return insufficient-evidence |
| Proposal fails validation | Generator bug or bad samples | rejected-by-validation outcome |
| Effective metadata unchanged after propose | **Correct** | Only install changes it |
| Effective metadata changed after propose | Auto-install bug | Fail acceptance; fix service |
| AI timeout / no credentials | Expected in air-gap | Heuristics-only path |
| 400 singular `agentId` | Wrong header | Plural `agent-ids` |
| Profiling wrong tenant | Bad org header | Fresh `sandbox*` only |

---

## 12. In-process vs HTTP

| Mode | Use when | Caution |
|---|---|---|
| HTTP `/api/intelligence/*` | Remote hosts, Studio, demos | Prefer for product boundaries |
| In-process `@x12i/memorix-intelligence` | Trusted platform workers | Still must not call install implicitly |

Even in-process, keep proposal creation and metadata install in **separate functions / jobs**. A single “profileAndApply” helper is an anti-pattern.

```ts
// Good: explicit stages
const profile = profileRecords(samples, opts);
const proposal = createProposal(profile, opts);
// ... persist proposal artifact, notify reviewers ...
// later, after approval:
await metadataRuntime.install({ pack: approvedPack, confirm: true, scope });
```

---

## 13. Acceptance script (outline)

```bash
ORG=$(node -e "console.log('sandbox'+Math.random().toString(36).slice(2,10))")
H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")

# baseline
curl -s "${H[@]}" -X POST "$SERVICE/api/metadata/install" \
 -H "content-type: application/json" \
 -d '{"packId":"opx","confirm":true}'

BEFORE=$(curl -s "${H[@]}" "$SERVICE/api/metadata/effective" | shasum)

# profile + propose (AI disabled / no keys in env)
curl -s "${H[@]}" -X POST "$SERVICE/api/intelligence/profile" \
 -H "content-type: application/json" \
 -d @./fixtures/employees-sample.json

curl -s "${H[@]}" -X POST "$SERVICE/api/intelligence/proposals" \
 -H "content-type: application/json" \
 -d '{"fromProfile":true,"label":"employees"}'

AFTER_PROPOSE=$(curl -s "${H[@]}" "$SERVICE/api/metadata/effective" | shasum)
test "$BEFORE" = "$AFTER_PROPOSE" # must hold — no auto-install

# human gate simulated: only then install a reviewed pack/draft
# curl ... /api/metadata/install ...
```

Gate assertions:

- [ ] Profile succeeds without AI credentials
- [ ] Propose does not change effective metadata hash
- [ ] Insufficient-evidence / rejected-by-validation are representable
- [ ] Install requires `confirm: true` (or Studio equivalent)
- [ ] Org matches `sandbox*`; agents `["opx"]`

---

## 14. Decision tree

```text
Do I need live metadata changed?
├─ No → profile / propose / compare / export only
└─ Yes → explicit /api/metadata/install|publish after human review

Are samples deterministic fixtures?
├─ Yes → good for acceptance
└─ No, production scrape only
 └─ Still never auto-install; prefer shadowed sandbox* rehearsal

Is AI unavailable?
└─ Continue with heuristics; mark insufficient if needed

Did validation reject the draft?
└─ Do not install; fix evidence or rules

Am I about to write records from intelligence?
└─ Stop. Intelligence does not own data-plane writes.

Did effective metadata change on propose alone?
└─ Fail the gate — auto-install regression
```

---

## 15. Anti-patterns

| Anti-pattern | Why it fails | Do this instead |
|---|---|---|
| Auto-install on propose | Silent production metadata drift | Explicit install with confirm |
| Treat AI confidence as epistemic truth | Wrong gate | Evidence + human review |
| Intelligence writes snapshots / links | Wrong package boundary | Pipelines / relationship engine |
| Require live AI for CI | Blocks air-gapped gates | Deterministic fixtures |
| Profile on live customer org “for fun” | Risk + habit | Fresh `sandbox*` |
| Hide insufficient-evidence | Forces bad installs | Surface as first-class outcome |
| Merge propose + install in one host API | Skips review | Two calls, two UX steps |
| Invent abstract collections from suggestions | Violates virtual abstracts | Bindings only after install |
| Use proposal text as record payload | Wrong layer | Metadata vs data plane |

---

## 16. Relation to other books

| Topic | Book |
|---|---|
| Agents, packs, install semantics | `05` Metadata |
| Studio proposal review UX | Builders twin + `09` Studio |
| OpX pack as approved baseline | `11` Agent packs |
| “Intelligence did nothing” symptom | `13` Troubleshooting |

Intelligence does **not** change `memorix-record/2`. It only drafts **metadata** that later constrains writers/readers after install.

Hard-rule cross-check: explicit metadata install; intelligence never auto-publishes; deterministic fixtures for acceptance (see [HARD-RULES.md](../../HARD-RULES.md) and documentation hard rules).

---

## 17. Worked proposal shapes (conceptual)

### Insufficient evidence

```json
{
 "outcome": "insufficient-evidence",
 "label": "employees",
 "scope": { "orgId": "sandbox…", "agentIds": ["opx"] },
 "reasons": [
 "sampleCount < minimum",
 "conflicting types at $.role"
 ],
 "profileFingerprint": "…",
 "suggestions": []
}
```

Host UI must render this as a terminal-but-honest state — not as an empty spinner that invites “Apply anyway.”

### Rejected by validation

```json
{
 "outcome": "rejected-by-validation",
 "errors": [
 { "code": "METADATA_SCHEMA", "path": "objectTypes[0].contentTypes", "message": "…" }
 ],
 "draft": null
}
```

Do not install. Fix the generator or samples; re-profile.

### Evidence-backed suggestion (installable only after review)

```json
{
 "outcome": "suggestion",
 "label": "work-items",
 "evidence": {
 "paths": ["$.status", "$.priority", "$.assigneeId"],
 "cardinalityHints": [{ "path": "$.priority", "approxDistinct": 4 }]
 },
 "draft": {
 "objectTypes": ["…additive fragment…"],
 "relationshipDefinitions": ["…optional…"]
 },
 "aiAssisted": false
}
```

When `aiAssisted: true`, Studio/host must visually separate AI extras from deterministic evidence.

---

## 18. Security and tenancy notes

- Profiles and proposals are **org-scoped**. Never reuse a proposal artifact across orgs.
- Do not log raw customer PII from production scrapes into shared proposal stores for demos — use opx fixtures.
- AI adapters must not receive secrets embedded in samples; redact or use synthetic fixtures.
- Compare/export outputs may contain structural paths — treat them as sensitive metadata about the tenant’s shape.

---

## 19. Next

| Track | Link |
|---|---|
| Review / reject / install UX | [Builders twin](../builders/BOOK.md) |
| Metadata install contracts | [Metadata developers](../../05-metadata-agents-abstracts/developers/BOOK.md) |
| Studio Design area | [Workflow & Studio builders](../../09-workflow-and-studio/builders/BOOK.md) |
| OpX pack baseline | [Agent packs developers](../../11-agent-packs-and-opx/developers/BOOK.md) |
| Failure matrix | [Migration & troubleshooting](../../13-migration-troubleshooting/developers/BOOK.md) |

---

*End of Structural Intelligence — Developers.*
