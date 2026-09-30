# Intelligence propose → human install

> **Use case id:** `intelligence-propose-install`
> **Goal:** Profile and propose metadata, then install only via deliberate human action.
> **Audiences:** developers
> **Tags:** intelligence, metadata

## Reading path

1. **Structural Intelligence** (developers) → chapters: `2-deterministic-profile-first`, `3-propose-from-evidence`, `4-human-install-the-only-write-path`, `15-anti-patterns`
1. **Metadata, Agents, Abstracts & Mappings** (developers) → chapters: `9-install-and-publish-never-auto`

## From: Structural Intelligence — 2. Deterministic profile first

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

## From: Structural Intelligence — 3. Propose from evidence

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

## From: Structural Intelligence — 4. Human install (the only write path)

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

## From: Structural Intelligence — 15. Anti-patterns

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

- **Data Access Patterns** (`04-data-access-patterns`) — Decision matrix — best / acceptable / forbidden access methods for real client tasks.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
