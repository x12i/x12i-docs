# @x12i/audit-producer

Server-only manifest registration and commit-intent builder for x12i audit. Node.js 22 or later is required. Server-only; do not ship to browsers.

Install with `npm install @x12i/audit-producer`.

## Quickstart

```js
import { createProducer } from '@x12i/audit-producer';

const producer = createProducer({
  producerId: 'docs',
  events: [{
    type: 'docs.page.updated',
    eventVersion: 1,
    category: 'change',
    displayKey: 'docs.page.updated',
    allowedFields: ['changedFields'],
  }],
});
const intent = producer.change(
  {
    orgId: 'org-a',
    workspaceId: 'ws-a',
    appId: 'docs',
    producerId: 'docs',
    channel: 'rest',
    requestId: 'req-1',
    actor: { type: 'user', id: 'user-a' },
  },
  {
    type: 'docs.page.updated',
    eventVersion: 1,
    subject: { app: 'docs', kind: 'page', id: 'page-1' },
    data: { changedFields: ['content'] },
  },
);
console.log(intent.type, intent.category);
```

Import createProducer from @x12i/audit-producer. Register a disposable docs producer and build one change intent.

producer.change returns an intent for docs.page.updated with category change.

## Recovery

If change throws, confirm the event type and version are listed on the producer manifest and retry with a fresh producer instance.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
