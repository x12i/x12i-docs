# @x12i/audit-mongo

MongoDB adapter for the x12i audit ledger. Node.js 22 or later is required. Needs a MongoDB driver peer at runtime.

Install with `npm install @x12i/audit-mongo`.

## Quickstart

```js
import { createMongoLedger, migrate } from '@x12i/audit-mongo';

console.log(typeof createMongoLedger, typeof migrate);
```

Import createMongoLedger and migrate from @x12i/audit-mongo and confirm both exports are functions without opening a database.

typeof createMongoLedger and typeof migrate are both function.

## Recovery

If the import fails, install @x12i/audit-mongo from npm and avoid calling createMongoLedger until a disposable Mongo database is available.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
