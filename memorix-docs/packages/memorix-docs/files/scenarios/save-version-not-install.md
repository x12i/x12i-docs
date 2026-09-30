---
id: "save-version-not-install"
type: "scenario"
title: "A pack version was saved but not installed"
summary: "Save version succeeded; effective metadata is still the previous install."
audiences: ["builders", "developers"]
invariants: ["Save version does not change effective metadata"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# A pack version was saved but not installed

## Situation

Builder or API saved a pack version with a message; install was not confirmed.

## Decision

Install to go live, save another version, or leave history as-is?

## Signals

- Version appears in history
- Effective metadata unchanged

## Paths

### Install (optional versionMessage)

**When:** Reviewed pack should become live

Only install makes the pack effective; Magit may stamp magitCommit lineage.

Guides: `validate-install-pack`

### Keep snapshot only

**When:** Not ready to change runtime

History is useful without going live.

Guides: `save-pack-version`
