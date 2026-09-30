# Certify a connector against API Simulator

> **Use case id:** `certify-connector-aps`
> **Goal:** Run APS named scenarios via startApsSession and prove pull/push evidence without a live provider estate.
> **Audiences:** developers
> **Tags:** connectors, aps, certification

## Reading path

1. **Connector Framework** (developers) → chapters: `6-reference-connectors`, `7-aps-certification`

## From: Connector Framework — 6. Reference connectors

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

## Also see

- **Connector Framework** (`15-connector-framework`) — Author provider connectors with memorix-connector/1 — streams, workflows, collectStream, Credorix credentials, and APS certification.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
