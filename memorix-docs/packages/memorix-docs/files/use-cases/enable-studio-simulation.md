# Enable Studio simulation via API Simulator

> **Use case id:** `enable-studio-simulation`
> **Goal:** Turn simulation on in Studio, advertise capabilities.simulation on connectors, and ship pack APS scenario assets — never a private mock server.
> **Audiences:** developers, builders
> **Tags:** simulation, aps, studio, connectors

## Reading path

1. **Connector Framework** (developers) → chapters: `7-aps-certification`, `10-studio-simulation-via-aps`
1. **Building Services** (developers) → chapters: `15-simulation-mode-for-services`

## From: Connector Framework — 7. APS certification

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

## From: Connector Framework — 10. Studio simulation via APS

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

## From: Building Services — 15. Simulation mode for services

Callable HTTP services and pack sources that participate in Studio simulation MUST use **`@x12i/api-simulator`** — same engine as connector certification, with **pack-owned domain scenarios**.

| Requirement | Detail |
|-------------|--------|
| Advertise | `/health.simulation = { supported, active, scenarioId? }` (APS-CF-FR-011) |
| Assets | Ship `simulation/pack.simulation.json` + data in the package (APS-CF-FR-012) |
| Studio | Operator toggles Simulation; `memorix-service` sends/receives `x-memorix-simulation` |
| Mock upgrade | Prefer **simulation** wording; do not expand unit `mock-provider` into product mode |
| Gaps | Missing APS APIs → write APS-CF-FR/CR; **no** private mock HTTP workaround |

opx and knowx ship tailored assets under `memorix-opx-pack/simulation/` and `memorix-knowx-pack/simulation/`. Host rebuild as APS package-sim is **blocked** on APS-CF-CR-005 — see `docs/connector-framework/APS-PACKAGE-SIM-BLOCKED.md`.

Tutorial: `add-aps-simulation-to-service`.

## Also see

- **Connector Framework** (`15-connector-framework`) — Author provider connectors with memorix-connector/1 — streams, workflows, collectStream, Credorix credentials, and APS certification.
- **Workflow & Studio** (`09-workflow-and-studio`) — Design · Operate · Explore — scope bar ≡ headers, workflow siblings, embedding guidance. Builders primary.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
