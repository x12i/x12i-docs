# Package opx fixtures and acceptance harness

> **Use case id:** `opx-pack-fixtures`
> **Goal:** Build or extend an agent pack with sandbox* acceptance, goldens, and harness commands.
> **Audiences:** developers
> **Tags:** opx-pack, fixtures, acceptance

## Reading path

1. **Agent Packs & OpX** (developers) → chapters: `2-pack-layout`, `3-harness-up-down-reset-accept`, `7-install-into-a-fresh-acceptance-org`, `6-golden-v2-validation`

## From: Agent Packs & OpX — 2. Pack layout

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

## From: Agent Packs & OpX — 3. Harness: up / down / reset / accept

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

## From: Agent Packs & OpX — 6. Golden V2 validation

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

## Also see

- **Platform Overview** (`00-platform-overview`) — Surfaces, packages, hard rules, and where to start — developers and builders twins.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
