# @x12i/api-hub-cache

Use createCache and cacheKey to cache responses by a namespace and input.

Install with `npm install @x12i/api-hub-cache`.

## Quickstart

Use ttlSeconds('6h') for the six-hour tier, and verify equivalent inputs produce repeatable keys in the same namespace.

ttlSeconds('6h') returns 21600. Changing the namespace changes the key.

## Recovery

On a cache miss, recompute the result and check the cache namespace and expiry.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

