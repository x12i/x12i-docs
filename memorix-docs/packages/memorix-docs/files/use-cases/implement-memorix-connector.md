# Implement a Memorix connector

> **Use case id:** `implement-memorix-connector`
> **Goal:** Author a provider connector with @x12i/memorix-connector-sdk so operators can run one source-level Pull that lands exact raw with safe checkpoints.
> **Audiences:** developers
> **Tags:** connectors, memory, sdk

## Reading path

1. **Connector Framework** (developers) → chapters: `the-central-mental-model`, `1-packages-and-install`, `2-protocol-and-defineconnector`, `3-streams-workflow-collectstream`, `8-must-and-must-not`

## From: Connector Framework — The central mental model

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

## From: Connector Framework — 1. Packages and install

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

## From: Connector Framework — 2. Protocol and defineConnector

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

## From: Connector Framework — 3. Streams, workflow, collectStream

- **Streams** are durable collection lanes keyed by `orgId × sourceId × streamId × mode × workRef`.
- **Workflow** steps: `command` | `poll` | `collect` | `control` | `parallel` | `branch`.
- **`collectStream`** pages through the provider and commits via the host `CommitPagePort` — never advance checkpoints without a successful land.
- Return **exact** provider-native payloads under item `data` / `payload`.
- Honor host `ExecutionBudget`, abort signal, and page size.

Checkpoint methods in v1: `cursor`, `watermark`, `fullScanHash` (and host-owned combinations shown in refs).

---

## From: Connector Framework — 8. Must and must-not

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

## Also see

- **Relationships & Memory** (`06-relationships-and-memory`) — Exact Memory ingest and relationship engine links — never associated* payloads on records.
- **Building Services** (`07-services`) — When to build a service, handlers, pipeline invoke, and core-service / ports-manager / api-live-view.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
