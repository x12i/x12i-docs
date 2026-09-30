---
id: "pack-versioning"
type: "concept"
title: "Pack versioning (save version ≠ install)"
summary: "Magit-backed org pack snapshots and install lineage — not subject-data revisions."
problem: "Without pack history, builders cannot tell what was saved before an install or which commit went live."
why: "Auditable pack snapshots stay separate from making metadata live; checksum integrity and Magit commit lineage stay distinct."
mentalModel: "Save or stage a version (not live). Install / restore / publish make a version live. Multi-agent release sets apply atomically or roll back. Checksum ≠ Magit commit. Default-on with durable Mongo; METADATA_MAGIT=0 disables."
audiences: ["developers", "builders"]
prerequisites: ["explicit-metadata-installation"]
related: ["explicit-metadata-installation", "effective-metadata", "record-revisions", "intelligence-proposals"]
guideIds: ["validate-install-pack", "save-pack-version", "stage-proposal", "compare-pack-versions", "restore-pack-version", "publish-pack-release"]
exampleIds: ["pack-version-save-not-install"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Pack versioning (save version ≠ install)

## What is

Magit-backed org pack snapshots and install lineage — not subject-data revisions.

## Problem

Without pack history, builders cannot tell what was saved before an install or which commit went live.

## Why

Auditable pack snapshots stay separate from making metadata live; checksum integrity and Magit commit lineage stay distinct.

## Mental model

Save or stage a version (not live). Install / restore / publish make a version live. Multi-agent release sets apply atomically or roll back. Checksum ≠ Magit commit. Default-on with durable Mongo; METADATA_MAGIT=0 disables.

## How it works

Save or stage → Magit commit only. Install / restore / publish → live + lineage. Multi-agent sets share magitRelease and roll back on failure.

## How to

- [`validate-install-pack`](../guides/validate-install-pack.md)
- [`save-pack-version`](../guides/save-pack-version.md)
- [`stage-proposal`](../guides/stage-proposal.md)
- [`compare-pack-versions`](../guides/compare-pack-versions.md)
- [`restore-pack-version`](../guides/restore-pack-version.md)
- [`publish-pack-release`](../guides/publish-pack-release.md)

## Examples

- [`pack-version-save-not-install`](../examples/pack-version-save-not-install.md)

## Related

- `explicit-metadata-installation`
- `effective-metadata`
- `record-revisions`
- `intelligence-proposals`
