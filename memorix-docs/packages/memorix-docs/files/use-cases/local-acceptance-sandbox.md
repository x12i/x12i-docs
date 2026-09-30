# Run local acceptance on sandbox*

> **Use case id:** `local-acceptance-sandbox`
> **Goal:** Bring up the stack with opx-pack and prove the opx narrative in an isolated org.
> **Audiences:** developers
> **Tags:** acceptance, opx, local

## Reading path

1. **Platform Overview** (developers) → chapters: `6-the-opx-mental-path-end-to-end`, `7-local-stack-quick-start`
1. **Agent Packs & OpX** (developers) → chapters: `3-harness-up-down-reset-accept`, `7-install-into-a-fresh-acceptance-org`
1. **Migration & Troubleshooting** (developers) → chapters: `5-isolation-acceptance-orgs`

## From: Platform Overview — 6. The opx mental path end to end

1. **Scope** — create/select fresh `sandbox*`, set `agentIds: ["opx"]`.
2. **Resolve metadata** — install opx pack; load types, views, pipelines for that scope.
3. **Write / read** — data plane (`/api/data`) for subject content.
4. **Ingest** — Memory lands exact raw → pipelines promote → relationships link.
5. **Operate** — verify/rebuild links, inspect runs, install proposed metadata (**human** confirm).

Composition example: request all content about `WI-100` and receive siblings (snapshot, workflow, analyses) without flattening them into one document.

![Composed subject](../screenshots/10-composed-subject.png)

Agent inheritance (Design) selects which metadata definitions contribute to effective resolution:

![Agents inheritance](../screenshots/02-agents-inheritance.png)

---

## From: Platform Overview — 7. Local stack (quick start)

From the monorepo after workspace install:

```bash
node scripts/dev-stack.mjs
# opens browser tabs: stack status, /_live views, Studio
# use --no-open to skip browser tabs
```

| Surface | Default URL |
|---|---|
| Studio | http://127.0.0.1:5101/ |
| Stack status | http://127.0.0.1:5103/ (hub — not Studio; links to each `/_live`) |
| Service live view | http://127.0.0.1:5100/_live (`@x12i/api-live-view` via `@x12i/core-service`) |
| Service OpenAPI | http://127.0.0.1:5100/api/openapi.json |
| Service health | http://127.0.0.1:5100/health |
| Opx-source live / health | http://127.0.0.1:5102/_live · `/health` |

Ports: Memorix zone **5100–5119** (even = API, odd = UI) from [`@x12i/ports-manager`](../../ports-manager/). Avoid **5000/7000** (macOS AirPlay). Quarantine **5000–5099**. How-to for new HTTP workers: [Building Services — HTTP process compliance](../../07-services/developers/BOOK.md#http-process-compliance-local-services). Remote data clients call `/api/*` only — do not install ports kits.

```bash
curl -sS \
 -H 'x-memorix-org-id: sandbox-demo' \
 -H 'x-memorix-agent-ids: opx' \
 http://127.0.0.1:5100/api/openapi.json
```

What to install in *your* app:

```bash
# Default remote host: nothing required for HTTP
npm install @x12i/memorix-format@^3.0.1 # optional offline validate/migrate

# Trusted platform process only:
npm install @x12i/memorix-data@^3.0.1 @x12i/memorix-metadata-runtime@^3.0.1

# New HTTP services in x12i/exellix (bind a port):
npm install @x12i/core-service
```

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

## From: Migration & Troubleshooting — 5. Isolation & acceptance orgs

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

## Also see

- **Migration & Troubleshooting** (`13-migration-troubleshooting`) — associated* rejection, stale revisions, HTTP failure matrix, escalate packets.
- **author-new-agent-pack** (`author-new-agent-pack`) — 

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
