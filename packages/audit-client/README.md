# @x12i/audit-client

Typed read and export client for the x12i audit service. Node.js 22 or later is required.

Install with `npm install @x12i/audit-client`.

## Quickstart

```js
import { createAuditClient } from '@x12i/audit-client';

const client = createAuditClient({
  baseUrl: 'http://127.0.0.1:9',
  headers: { 'x-org-id': 'org-demo', 'x-principal-id': 'user-demo' },
});
console.log(typeof client.activity.query, typeof client.audit.query);
```

Import createAuditClient from @x12i/audit-client and construct a client pointed at a disposable unreachable base URL without sending a request.

The client exposes activity.query and audit.query functions.

## Recovery

If construction fails, confirm baseUrl is an absolute http(s) URL and headers is a plain object.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
