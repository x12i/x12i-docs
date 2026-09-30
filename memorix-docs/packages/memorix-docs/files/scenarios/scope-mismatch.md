---
id: "scope-mismatch"
type: "scenario"
title: "Scope does not match the intended workspace"
summary: "Detected organization/agent scope differs from the task."
audiences: ["builders", "developers"]
invariants: ["Do not write while scope is wrong"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Scope does not match the intended workspace

## Situation

Studio or API session is scoped to a different org/agent than intended.

## Decision

Apply a different scope or stop?

## Signals

- Wrong org label
- Unexpected agent inheritance set

## Paths

### Apply correct scope

**When:** You can select the intended org/agent

Isolation is restored before any mutation.

Guides: `apply-scope`

### Stop

**When:** Correct scope is unavailable or unauthorized

Escalate rather than act in the wrong workspace.

Guides: _none_

## Escalation

Ask an operator for access to the intended workspace.
