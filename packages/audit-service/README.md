# @x12i/audit-service

Ingestion, publication, query, and export engine for the x12i audit log. Node.js 22 or later is required.

Install with `npm install @x12i/audit-service @x12i/audit-testing`.

## Quickstart

```js
import { createMemoryLedger, ingestFact } from '@x12i/audit-service';
import { sampleDraft } from '@x12i/audit-testing';

const store = createMemoryLedger();
const outcome = await ingestFact(store, sampleDraft());
console.log(outcome.status);
```

Import createMemoryLedger and ingestFact from @x12i/audit-service with sampleDraft from @x12i/audit-testing. Ingest one disposable fact.

ingestFact completes and returns an outcome status such as inserted for the sample draft.

## Recovery

If ingest fails validation, call sampleDraft() with no overrides and confirm SCHEMA_VERSION matches the published contracts package.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
