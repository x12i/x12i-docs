---
id: "revision-safe-write"
type: "diagram"
title: "Revision-safe write flow"
summary: "Load, write with expected revision, success or conflict with reload/retry."
why: "Makes stale-write recovery explicit."
diagramType: "state"
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Revision-safe write flow

Load, write with expected revision, success or conflict with reload/retry.

## Why

Makes stale-write recovery explicit.

## How to read

Conflict path returns to reload; success updates revision.

## Text alternative

Load a record and its revision. Write with that expected revision. On success the revision advances. On conflict, reload and retry or escalate; the record was not changed by the failed write.

## Nodes

- **Load** (`load`)
- **Write + expected rev** (`write`)
- **Success** (`ok`)
- **Conflict** (`conflict`)
- **Reload/retry** (`reload`)

## Edges

- load → write
- write → ok (match)
- write → conflict (stale)
- conflict → reload
- reload → write
