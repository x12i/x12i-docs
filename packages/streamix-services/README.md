# @x12i/streamix-services

Mongo-backed activity store and HTTP API for Streamix. One database per organization. Node.js 22 or later is required. MongoDB is required for live store calls.

Install with `npm install @x12i/streamix-services`.

## Quickstart

```js
import { demoActivities, StreamixService } from '@x12i/streamix-services';

const demo = demoActivities('activity', 'user_1');
console.log(Array.isArray(demo.activities), typeof StreamixService);
```

Import demoActivities and StreamixService from @x12i/streamix-services. Call demoActivities for the activity preset without connecting to MongoDB.

demoActivities returns an object with a non-empty activities array and StreamixService is a constructor or class function.

## Recovery

If imports fail, install @x12i/streamix-services from npm and keep Mongo connection calls out of the dry check.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
