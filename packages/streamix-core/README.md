# @x12i/streamix-core

Activity, scope, and configuration model for Streamix. Node.js 22 or later is required.

Install with `npm install @x12i/streamix-core`.

## Quickstart

```js
import { directionOf, databaseName } from '@x12i/streamix-core';

const scope = { orgId: 'org_demo', mode: 'personal', senderId: 'user_1' };
const direction = directionOf({ actor: { id: 'user_1' } }, scope);
console.log(direction, databaseName('streamix', scope.orgId));
```

Import directionOf and databaseName from @x12i/streamix-core. Compute direction for a synthetic activity and a database name for an org scope.

directionOf returns outgoing when the actor matches the personal sender. databaseName includes the org id.

## Recovery

If direction is null, confirm the activity includes actor.id and the personal scope includes senderId.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
