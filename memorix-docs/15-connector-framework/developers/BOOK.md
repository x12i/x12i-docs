# Connector Framework — Developers

**Audience:** Engineers authoring provider connectors with `@x12i/memorix-connector-sdk`.  
**Twin:** [Builders version](../builders/BOOK.md)  
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md).  
**Packages:** `@x12i/memorix-connector-sdk@^1.1.1`, `@x12i/memorix-connector-refs@^1.0.3`, `@x12i/xml-api-helper@^1.0.0`, `@x12i/memorix-memory`, `@x12i/memorix-service`, `@x12i/credorix-client@^1.3.1`, `@x12i/api-simulator@^1.2.0`.  
**Prerequisites:** [Relationships & Memory](../../06-relationships-and-memory/developers/BOOK.md) · [Services](../../07-services/developers/BOOK.md).  
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md)  
**Status:** Present-tense product documentation for protocol `memorix-connector/1`.

---

## How to read this guide

1. Start with the **central mental model** — connectors choreograph providers; Memorix owns landing.
2. Use **packages and install**, then **defineConnector** / **collectStream**.
3. Wire **Credorix** for production credentials; use **APS testing** for certification.
4. Copy patterns from **reference connectors**, not ad-hoc fetch scripts.

---

## The central mental model

> **One connector contract for source workflows, checkpoints, raw persistence, and reusable data.**

| Owner | Responsibility |
|---|---|
| Connector | Provider APIs, order, pagination, identity, checkpoint candidates, error map |
| Memorix | Checkpoints, atomic `commitPage`, dedup, quarantine, run ledger, schedules, Studio |
| Credorix | Purpose-bound credentials + governed egress |
| API Simulator | Deterministic provider scenarios for certification |

```text
Provider APIs
  → connector pull / receive (ctx.workflow + ctx.collectStream)
  → Memorix commitPage → *-raw
  → pipelines promote to business content (not the connector)
```

See [diagrams/connector-boundary.md](../diagrams/connector-boundary.md).

---

## 1. Packages and install

```bash
npm install @x12i/memorix-connector-sdk@^1.1.1
# optional reference patterns
npm install @x12i/memorix-connector-refs@^1.0.3
# XML helpers when needed
npm install @x12i/xml-api-helper@^1.0.0
```

| Export | Purpose |
|---|---|
| `@x12i/memorix-connector-sdk` | `defineConnector`, workflow, `collectStream`, types, Credorix adapters |
| `.../host` | In-process host, staged content |
| `.../remote` | Remote commit page / host client |
| `.../testing` | Conformance ports + `startApsSession` / `assertApsEvidence` |
| (removed) | Use defineConnector only — no MemoryConnector wrap |

This SDK has **no Mongo dependency**. Persistence goes through host ports.

Production Credorix: set `CREDORIX_SERVICE_URL` (and optional `CREDORIX_CALLER_ID` / `CREDORIX_CALLER_TOKEN`) on `memorix-service`. Dev without Credorix falls back to fixture static credentials — not a production path.

---

## 2. Protocol and defineConnector

- Protocol version: `memorix-connector/1`
- Unsupported majors → `CONNECTOR_PROTOCOL_UNSUPPORTED`

```ts
import {
  defineConnector,
  defineWorkflow,
  defineStreamTemplates,
  commandStep,
  pollStep,
  collectStep,
} from "@x12i/memorix-connector-sdk";

export default defineConnector({
  id: "provider-connector",
  version: "1.0.0",
  capabilities: { pull: true, cursor: true },
  streams: defineStreamTemplates([
    {
      streamId: "results",
      objectType: "provider-result",
      dataCategory: "entity",
      identity: { kind: "path", path: "id" },
      checkpoint: { method: "cursor", strategyVersion: 1 },
    },
  ]),
  workflow: defineWorkflow({
    id: "default",
    version: 1,
    steps: [
      commandStep({ id: "start-export", title: "Prepare export" }),
      pollStep({ id: "wait-for-export", dependsOn: ["start-export"] }),
      collectStep({
        id: "collect-results",
        streamId: "results",
        dependsOn: ["wait-for-export"],
      }),
    ],
  }),
  async pull(ctx) {
    await ctx.workflow.run(/* workflow from defineWorkflow above */, {
      handlers: {
        "start-export": async () => {/* provider command */},
        "wait-for-export": async () => {/* poll */},
        "collect-results": async () =>
          ctx.collectStream({
            streamId: "results",
            fetchPage: async ({ checkpoint }) => ({
              items: [],
              nextCheckpoint: checkpoint,
              complete: true,
            }),
          }),
      },
    });
  },
});
```

Required package assets:

1. `memorix.connector.json` manifest (no secrets)
2. `source.schema.json` with credential-reference selectors
3. Stream templates — stable `streamId`, concrete object types, identity, checkpoint method
4. One authoritative workflow (+ hash)
5. `pull(ctx)` via `ctx.workflow.run` + `ctx.collectStream`
6. Optional `receive` / `verifyReceive` / `configureReceive` / `validate` / `health`
7. Provider error map + fixtures + conformance tests + operator runbook

---

## 3. Streams, workflow, collectStream

- **Streams** are durable collection lanes keyed by `orgId × sourceId × streamId × mode × workRef`.
- **Workflow** steps: `command` | `poll` | `collect` | `control` | `parallel` | `branch`.
- **`collectStream`** pages through the provider and commits via the host `CommitPagePort` — never advance checkpoints without a successful land.
- Return **exact** provider-native payloads under item `data` / `payload`.
- Honor host `ExecutionBudget`, abort signal, and page size.

Checkpoint methods in v1: `cursor`, `watermark`, `fullScanHash` (and host-owned combinations shown in refs).

---

## 4. Credentials and Credorix

Production path:

1. Host mints a Credorix delegation (`@x12i/credorix-client`).
2. SDK adapts ports: `credentialHandleFromDelegation`, `adaptGovernedHttpPort`.
3. Connector resolves only via `ctx.credentials.resolve({ purpose })` and `ctx.http`.

Purposes: `provider-http` | `provider-sign` | `webhook-verification` | `material-lease`  
(Legacy `provider-request` → `provider-http`.)

Capability kinds: `brokered-fetch` (descriptor only — call `ctx.http`), `injectable-auth`, `per-request-signing`, `material-lease`.

**Must not:** global `fetch`, env secret reads, inline secrets in source definitions, `capability.request()` on brokered-fetch.

Env (service):

| Variable | Role |
|---|---|
| `CREDORIX_SERVICE_URL` | Credorix HTTP base URL — **required in prod** |
| `CREDORIX_CALLER_ID` | Caller id (default `memorix-service`) |
| `CREDORIX_CALLER_TOKEN` | Optional caller token |

---

## 5. Host surfaces

| Surface | Use |
|---|---|
| `createInProcessConnectorHost` | Unit / in-process collector |
| `./remote` | Commit over Memorix HTTP |
| `./testing` | Conformance commit port + APS session |
| Memory collector | Production pull/receive with Credorix when configured |

Conformance helpers: `createConformanceCommitPort`, `runConformancePull`, `runConformanceReceive`.

---

## 6. Reference connectors

Package `@x12i/memorix-connector-refs` ships patterns (not production estates):

| ID | Pattern |
|---|---|
| `ref-json-cursor` | JSON cursor pagination |
| `ref-watermark-tie-break` | Watermark + tie-breaker overlap |
| `ref-full-scan-hash` | Full scan with hash dedup |
| `ref-workflow-cpc` | Command → poll → collect |
| `ref-xml-native` | XML via `@x12i/xml-api-helper` |
| `ref-large-binary` | Large binary via `ctx.content.stage` |
| `ref-signed-push` | Signed push receive + `deliveryId` replay |

Unit tests use in-memory `mock-provider`. Certification uses APS (`npm run test:cert` in the refs package).

---

## 7. APS certification

```ts
import {
  startApsSession,
  assertApsEvidence,
} from "@x12i/memorix-connector-sdk/testing";

const aps = await startApsSession("cf.pull.cursor-multipage");
try {
  // inject aps.baseUrl as source defaultBaseUrl; pass aps.http as host http port
  assertApsEvidence(aps.session, { minHistory: 1 });
} finally {
  await aps.stop();
}
```

- Pin `@x12i/api-simulator@^1.2.0`.
- `startApsSession` starts an **in-process** CF HTTP harness (`listen(0)`) — no separate APS process required for cert.
- Named scenarios cover cursor, watermark, full-scan, workflow, XML, binary resume, and signed push matrix.
- APS pull scenarios do **not** require Mongo, Memorix service, or Credorix.

---

## 8. Must and must-not

**Must**

- Use `ctx.workflow.run` + `ctx.collectStream` for collection
- Return exact provider-native payloads
- Resolve secrets only via `ctx.credentials` / `ctx.http`
- Honor budget, abort signal, and page size
- Declare `capabilities.simulation: true` when the connector supports APS dual-target (Studio simulation)

**Must not**

- Advance checkpoints without a successful page land
- Access Mongo, global `fetch`, or raw secret files
- Call `capability.request()` — use `ctx.http`
- Promote / rename into business models inside pull
- Ask operators to run workflow steps individually
- Invent a private mock HTTP server for Studio simulation — use `@x12i/api-simulator` only (APS-CF-FR-009…012)

---

## 9. Related

- [Relationships & Memory](../../06-relationships-and-memory/developers/BOOK.md) — raw landing
- [Building Pipelines](../../08-pipelines/developers/BOOK.md) — promote after raw
- Monorepo contracts: `docs/connector-framework/frozen-contracts.md`, `requirements-traceability.md`, `CRX-CF-requirements.md`, `APS-CF-requirements.md`, `MX-CF-simulation-requirements.md`
- Package READMEs: `memorix-connector-sdk`, `memorix-connector-refs`

---

## 10. Studio simulation via APS

Product language: **simulation** (not mock). Engine: **`@x12i/api-simulator` only**.

| Layer | What |
|-------|------|
| Capability | `capabilities.simulation: true` on the connector manifest (MX-CF-FR-019). Projected on `GET /api/connectors`. |
| Studio | Scope-bar **Simulation ON/OFF** sends `x-memorix-simulation` (MX-CF-FR-020). |
| Service | `memorix-service` `/health` and `GET/PUT /api/simulation` report mode. |
| Domain data | Pack-shipped `simulation/pack.simulation.json` + data (opx / knowx). |
| Routing | When ON, Memory resolves provider URL to APS package-sim `baseUrl` (MX-CF-FR-021) — **blocked** until APS-CF-CR-005. |

### External packs — how to add simulation

1. Set `simulation: true` in `defineConnector` / `memorix.connector.json`.
2. Ship `simulation/pack.simulation.json` with scenario ids, seeds, and `dataRef` files (JSON/metadata is enough until you need custom handlers).
3. Host with APS **package-sim** APIs (APS-CF-FR-009…012) — **do not** grow a hand-rolled fixture server.
4. If APS lacks a needed API, write an **APS-CF-FR / CR** — do not workaround in Memorix.

Cert catalog (`cf.pull.*`) is for connector certification. Studio domain sims (Fieldstone, KnowX content) are **separate** package-sim scenarios.

Tutorial: `add-aps-simulation-to-service`. Use case: `enable-studio-simulation`.