# @x12i/audit-contracts

Browser-safe types and runtime schemas for the x12i audit log. Works in Node.js and browsers that support modern ESM.

Install with `npm install @x12i/audit-contracts`.

## Quickstart

```js
import { SCHEMA_VERSION, parseFactDraft } from '@x12i/audit-contracts';

const draft = parseFactDraft({
  schemaVersion: SCHEMA_VERSION,
  source: { producerId: 'docs', sourceId: 'src-1', commitRef: 'rev-1' },
  type: 'docs.page.updated',
  eventVersion: 1,
  category: 'change',
  outcome: 'committed',
  orgId: 'org-a',
  workspaceId: 'ws-a',
  appId: 'docs',
  actor: { type: 'user', id: 'user-a' },
  subject: { app: 'docs', kind: 'page', id: 'page-1' },
  occurredAt: '2026-11-09T12:00:00.000Z',
  recordedAt: '2026-11-09T12:00:00.000Z',
  displayKey: 'docs.page.updated',
  metadata: { changedFields: ['content'] },
});
console.log(draft.type, draft.schemaVersion);
```

Import SCHEMA_VERSION and parseFactDraft from @x12i/audit-contracts. Parse a disposable fact draft fixture.

parseFactDraft returns a draft whose schemaVersion equals SCHEMA_VERSION and type is docs.page.updated.

## Recovery

If parsing fails, compare the fixture against factDraftSchema fields and remove unknown keys before retrying.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
