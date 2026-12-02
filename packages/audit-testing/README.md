# @x12i/audit-testing

In-memory fixtures, fake policy, and fault injection for x12i audit adopters. Node.js 22 or later is required.

Install with `npm install @x12i/audit-testing`.

## Quickstart

```js
import { openAccess, createFakePolicy, sampleDraft } from '@x12i/audit-testing';

const access = openAccess();
const policy = createFakePolicy(access);
const draft = sampleDraft();
console.log(draft.type, typeof policy.authorizeActivity);
```

Import openAccess, createFakePolicy, and sampleDraft from @x12i/audit-testing and build a disposable fixture without network I/O.

sampleDraft returns a draft and createFakePolicy returns an object with an authorizeActivity function.

## Recovery

If sampleDraft validation fails, pass fewer overrides and keep schemaVersion defaults from the helper.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
