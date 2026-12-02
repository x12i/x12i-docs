# @x12i/email-service

Send mail through Google, Microsoft, or SMTP, and check the public test inbox. Node.js 22 or later is required for local helpers; Workers use the Cloudflare runtime.

Install with `npm install @x12i/email-service`.

## Quickstart

```js
import { providerPresets } from '@x12i/email-service/mailbox';

console.log(Object.keys(providerPresets).sort().join(','));
```

Import providerPresets from @x12i/email-service/mailbox and list the supported provider keys without opening a live mailbox.

providerPresets exports at least one known provider key such as gmail or microsoft.

## Recovery

If the mailbox subpath fails to resolve, install @x12i/email-service from npm and import @x12i/email-service/mailbox explicitly.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
