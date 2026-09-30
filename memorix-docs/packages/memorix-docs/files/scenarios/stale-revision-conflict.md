---
id: "stale-revision-conflict"
type: "scenario"
title: "A write returns a stale-revision conflict"
summary: "PATCH/PUT rejected because expected revision was stale."
audiences: ["developers"]
invariants: ["Conflict means the prior write did not apply"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# A write returns a stale-revision conflict

## Situation

API returned a revision conflict; record unchanged.

## Decision

Reapply from current revision or escalate?

## Signals

- 409/conflict
- expectedRevision mismatch

## Paths

### Reload and retry

**When:** Intended change still valid against current meaning

Safe recovery path.

Guides: `reload-retry-conflict`

### Escalate

**When:** Current meaning changed in a conflicting way

Guides: _none_
