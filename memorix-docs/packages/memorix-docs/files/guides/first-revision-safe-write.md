---
id: "first-revision-safe-write"
type: "guide"
title: "Perform a first revision-safe read/write"
summary: "Read a record, write with expected revision, verify."
why: "Revision preconditions prevent lost updates."
audiences: ["developers"]
related: ["record-revisions"]
conceptIds: ["record-revisions"]
exampleIds: ["memorix-record-envelope", "revision-safe-write", "revision-conflict-response"]
invariants: ["Never omit expected revision on conditional writes"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Perform a first revision-safe read/write

## How to

Read a record, write with expected revision, verify.

## Why this path

Revision preconditions prevent lost updates.

## Invariants

- Never omit expected revision on conditional writes

## Steps

1. **Read current record and revision** — Revision N known
2. **Write with expected revision N** — Success or conflict

## Verification

- Record shows revision N+1 on success

## Recovery

- On conflict, follow reload-and-retry guide

## What is

- [`record-revisions`](../concepts/record-revisions.md)

## Examples

- [`memorix-record-envelope`](../examples/memorix-record-envelope.md)
- [`revision-safe-write`](../examples/revision-safe-write.md)
- [`revision-conflict-response`](../examples/revision-conflict-response.md)
