---
id: "record-revisions"
type: "concept"
title: "Record revisions and stale-write conflicts"
summary: "Writes carry an expected revision; stale writers cannot overwrite newer data."
problem: "Lost updates when concurrent writers race."
why: "Revision preconditions preserve newer data and force explicit recovery."
mentalModel: "Load → mutate → write with expected revision → reload on conflict. Not the same as Magit pack versions."
audiences: ["developers", "builders"]
related: ["raw-records", "pack-versioning"]
guideIds: ["first-revision-safe-write", "reload-retry-conflict"]
exampleIds: ["memorix-record-envelope", "revision-safe-write", "revision-conflict-response"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Record revisions and stale-write conflicts

## What is

Writes carry an expected revision; stale writers cannot overwrite newer data.

## Problem

Lost updates when concurrent writers race.

## Why

Revision preconditions preserve newer data and force explicit recovery.

## Mental model

Load → mutate → write with expected revision → reload on conflict. Not the same as Magit pack versions.

## How it works

Load → mutate → write with expected revision → reload on conflict. Not the same as Magit pack versions.

## How to

- [`first-revision-safe-write`](../guides/first-revision-safe-write.md)
- [`reload-retry-conflict`](../guides/reload-retry-conflict.md)

## Examples

- [`memorix-record-envelope`](../examples/memorix-record-envelope.md)
- [`revision-safe-write`](../examples/revision-safe-write.md)
- [`revision-conflict-response`](../examples/revision-conflict-response.md)

## Related

- `raw-records`
- `pack-versioning`
