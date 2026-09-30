---
id: "pack-valid-not-installed"
type: "scenario"
title: "A metadata pack is valid but not installed"
summary: "Validation succeeded; runtime still on previous effective metadata."
audiences: ["builders"]
invariants: ["Intelligence proposals never auto-install"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# A metadata pack is valid but not installed

## Situation

Validate passed; install not confirmed.

## Decision

Explicitly install or cancel?

## Paths

### Install

**When:** Change is reviewed and approved

Guides: `validate-install-pack`

### Cancel

**When:** Not ready to change runtime

Validation alone must leave runtime unchanged.

Guides: _none_
