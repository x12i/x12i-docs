# @x12i/streamix-services

Mongo-backed activity store and HTTP API for Streamix. One database per organization. Node.js 22 or later is required. MongoDB is required for live store calls.

Install with `npm install @x12i/streamix-services`.

## Quickstart

```js
import { demoActivities, StreamixService } from '@x12i/streamix-services';

console.log(Array.isArray(demoActivities), typeof StreamixService);
```

Import demoActivities and StreamixService from @x12i/streamix-services without connecting to MongoDB.

demoActivities is an array and StreamixService is a constructor or class function.

## Recovery

If imports fail, install @x12i/streamix-services from npm and keep Mongo connection calls out of the dry check.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
