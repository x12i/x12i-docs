---
id: "validate-install-pack"
type: "guide"
title: "Validate and explicitly install a metadata pack"
summary: "Validate first, then confirm installation; optionally save a version and verify install lineage."
why: "Validation alone must not change runtime."
audiences: ["builders", "developers"]
related: ["explicit-metadata-installation", "pack-versioning"]
conceptIds: ["explicit-metadata-installation", "pack-versioning"]
exampleIds: ["metadata-pack-install", "pack-version-save-not-install"]
invariants: ["Intelligence proposals never auto-install", "Save version does not change effective metadata"]
confirmationRequired: true
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Validate and explicitly install a metadata pack

## How to

Validate first, then confirm installation; optionally save a version and verify install lineage.

## Why this path

Validation alone must not change runtime.

## Invariants

- Intelligence proposals never auto-install
- Save version does not change effective metadata

## Steps

1. **Validate pack** — Validation report
2. **Optionally save a pack version with a message (when versioning is enabled)** — Version recorded; live metadata unchanged
3. **Confirm install** — User confirms
4. **Install pack (optional versionMessage when Magit is on)** — Effective metadata updates; lineage may include magitCommit
5. **When Magit is on, check GET /api/metadata/raw lineage** — lineage has checksum, installedAt, and magitCommit when stamped

## Verification

- Effective metadata reflects the pack
- Standalone save alone left effective metadata unchanged

## What is

- [`explicit-metadata-installation`](../concepts/explicit-metadata-installation.md)
- [`pack-versioning`](../concepts/pack-versioning.md)

## Examples

- [`metadata-pack-install`](../examples/metadata-pack-install.md)
- [`pack-version-save-not-install`](../examples/pack-version-save-not-install.md)
