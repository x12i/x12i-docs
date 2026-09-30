---
id: "unresolved-relationship"
type: "scenario"
title: "A relationship target is unresolved"
summary: "Traversal returns an unresolved target marker."
audiences: ["developers", "builders"]
invariants: ["Do not hide unresolved targets"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# A relationship target is unresolved

## Situation

Related record cannot be resolved under the active definition.

## Decision

Repair, wait, or preserve/escalate?

## Paths

### Repair target

**When:** Target should exist and can be created/linked

Guides: `diagnose-unresolved`, `define-traverse-relationship`

### Preserve unresolved

**When:** Unresolved is intentional

Guides: `diagnose-unresolved`
