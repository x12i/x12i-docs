# HTTP process compliance (ports / health / live)

> **Use case id:** `http-process-compliance`
> **Goal:** Wire core-service, ports-manager, and api-live-view for any process that binds HTTP.
> **Audiences:** developers
> **Tags:** ports, core-service, http

## Reading path

1. **Building Services** (developers) → chapters: `14-reference`, `6-bind-and-deploy`
1. **Platform Overview** (developers) → chapters: `7-local-stack-quick-start`

## From: Building Services — 14. Reference

### Role comparison

| Role | Reads external? | Writes external? | Returns draft? | Uses AI? | Direct Memorix mutation? | Idempotency | Persistence owner |
|---|---|---|---|---|---|---|---|
| Collect | Yes | No | Raw handoff | No | Via Memory only | Cursor / content hash | Memory + data plane raw |
| Enrich | Optional | No | Yes | Optional | No — writer step | Key + revision write | Pipeline writer |
| Resolve | Optional | No | Candidates | Optional | No — relationship engine | Engine keys | Relationship engine |
| Action | Optional | Yes | Receipt | Optional | Domain write separate | **Mandatory** | External system + ledger |
| AI job | Via adapter | No | Yes | Yes | No — writer step | Captured input; one write | Pipeline writer |

### Packages

| Package | Use |
|---|---|
| `@x12i/memorix-metadata` | `services[]` definitions |
| `@x12i/memorix-pipeline` | Steps that invoke services |
| `@x12i/memorix-pipeline-runtime` | Run/attempt/artifact ledger |
| `@x12i/memorix-mapping` | Prefer before inventing a service |
| `@x12i/memorix-memory` | Collect / raw landing |
| `@x12i/memorix-data` | Canonical read/write ports |
| `@x12i/memorix-service` | HTTP `/api/*` |
| `@x12i/memorix-opx-pack` | Acceptance fixtures |
| `@x12i/core-service` | HTTP process compliance (ports, `/health`, `/_live`) |
| `@x12i/ports-manager` | Org port zones (Memorix **5100–5119**) |
| `@x12i/api-live-view` | Embeddable live request UI |

### HTTP process compliance (local services)

**Terminology:** TCP/HTTP **ports** (this section) are not Memorix **canonical data ports** (`PortHandler` / `write-record`). Different layers, same English word.

| Audience | Action |
|---|---|
| Remote Memorix **client** (calls `/api/*`) | Do **not** install these kits |
| New HTTP **worker** Memorix (or Studio) will call | **Must** use `@x12i/core-service` |
| Studio / opx-source / memorix-service | Already compliant |

Any x12i/exellix process that **binds an HTTP port** should use `@x12i/core-service` (pulls in `@x12i/ports-manager` + `@x12i/api-live-view`).

#### Compliance contract

1. Port from the org zone map (`port-map.json`) — env override OK; avoid/quarantine enforced 
2. `GET /health` → `{ ok, service, … }` 
3. `/_live` (+ inbound/worker rings) via api-live-view 
4. `x-correlation-id` on request/response 
5. Startup banner: origin · health · live · docs 

#### Fastify

```ts
import Fastify from "fastify";
import { attachCoreFastify } from "@x12i/core-service/fastify";

const app = Fastify();
const core = await attachCoreFastify(app, {
 identity: {
 id: "@x12i/my-enrich-worker",
 title: "Ops enrich worker",
 zoneId: "memorix",
 portKey: "api", // even API default in zone
 portEnv: "MY_WORKER_PORT",
 docsPath: "/openapi.json",
 },
 getHealth: async () => ({ ok: true, service: "@x12i/my-enrich-worker" }),
});

await app.listen({ port: core.port, host: "127.0.0.1" });
```

#### Node `http`

```ts
import http from "node:http";
import { createCoreNodeHttp, listenAndAnnounce } from "@x12i/core-service";

const core = createCoreNodeHttp({
 identity: {
 id: "opx-source",
 title: "Ops Source",
 zoneId: "memorix",
 portKey: "opxSource",
 portEnv: "OPX_SOURCE_PORT",
 docsPath: "/openapi.json",
 },
});
// tryHandleCore → /health + /_live; then your routes
```

#### Ports manager (Memorix zone)

| Default | Port | Env |
|---|---|---|
| `service` / `api` | **5100** | `MEMORIX_SERVICE_PORT` |
| `studio` / `ui` | **5101** | `MEMORIX_STUDIO_PORT` / `VITE_DEV_PORT` |
| `opxSource` | **5102** | `OPX_SOURCE_PORT` |
| `statusHub` | **5103** | `STACK_STATUS_PORT` |

Rules: zone **5100–5119** (20 contiguous); **even = API**, **odd = UI**; never bind avoid list (AirPlay **5000/7000**, …); quarantine **5000–5099**. CLI: `npx x12i-ports zone memorix`. Deep reference: package READMEs for `ports-manager`, `core-service`, `api-live-view`.

Prefer `core-service` over wiring `api-live-view` alone. Register the worker’s `ServiceRef.endpoint` to the even API origin the registry will POST to.

### Authoring checklist

- [ ] Decision guide says “service,” not mapping/Memory/relationship/pipeline alone
- [ ] Metadata has logical I/O + capabilities; no secrets/URLs as identity
- [ ] `ServiceRef` registered (`serviceId`); prod fails closed without it
- [ ] Handler is a `PortHandler` on a real `StepKind` (not invented `invoke-service`)
- [ ] Side effects and idempotency declared
- [ ] Drafts vs persistence split clear
- [ ] HTTP workers use `@x12i/core-service` (`/health`, `/_live`, zone port)
- [ ] Conformance + opx fixture tests green on `sandbox*`
- [ ] Evidence scan: no secrets in ledgers/artifacts

### Glossary (service terms)

| Term | Meaning |
|---|---|
| Service | Named capability with one logical pack definition (`id`) |
| ServiceRef | Runtime binding (`serviceId` + `kind` + optional endpoint) |
| Role / capability | Classification on that one model |
| StepKind / PortHandler | Executable pipeline step surface — dispatch key |
| Binding | Registry resolve for a `serviceId` (not handler dispatch) |
| Draft | Proposed content — not yet stored |
| DataRef | Reference to inline or artifact payload |
| Credential ref | Pointer to a secret; never the secret |
| Attempt | One try of a pipeline step that may invoke a service |
| TCP port / zone | Local bind address from ports-manager — not a data port |

### Next

- [Building Pipelines — Developers](../../08-pipelines/developers/BOOK.md)
- [Relationships & Memory](../../06-relationships-and-memory/developers/BOOK.md)
- [Intelligence](../../10-intelligence/developers/BOOK.md)
- Studio-oriented twin → [Builders](../builders/BOOK.md)

---

## From: Building Services — 6. Bind and deploy

### Registry

`createServiceRegistry` merges (later wins):

1. environment defaults (`ServiceRef[]`),
2. effective metadata services (via `servicesFromMetadata` — pack `id` bridged to `serviceId`),
3. pipeline-local `services[]` on the v2 `PipelineDefinition`.

Pipeline steps may set optional `serviceId`. The registry **resolves identity / endpoint / credentialRef** — it does **not** dispatch to a per-serviceId function. Dispatch remains `stepKind` → `PortHandler`.

`credentialRef` (or `auth.secretRef`) resolves at runtime. Resolved views expose `hasCredential` — never the secret.

### Production versus development

| Production | Development / test |
|---|---|
| Required real `PortHandler` for every used `StepKind` | Explicit stub / recorded adapter |
| Missing `serviceId` binding fails when the step references it | Opt-in only, clearly labeled |
| Durable ledger + artifact store | May use isolated fixtures |
| No fake success | Cannot silently become production default |

Startup fails closed when: required binding missing, handler is a silent stub, durable stores missing, `credentialRef` unresolvable for a required operation, or contracts incompatible.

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

## Also see

- **Migration & Troubleshooting** (`13-migration-troubleshooting`) — associated* rejection, stale revisions, HTTP failure matrix, escalate packets.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
