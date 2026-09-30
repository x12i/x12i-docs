---
id: "magit-unavailable"
type: "scenario"
title: "Pack versioning returns MAGIT_UNAVAILABLE"
summary: "POST|GET /api/metadata/versions returns 503; install still works without Magit lineage."
audiences: ["developers", "builders"]
invariants: ["Install works without Magit; magitCommit stays unset"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Pack versioning returns MAGIT_UNAVAILABLE

## Situation

METADATA_MAGIT=0 (or false/off/no), durable Mongo is missing, or Magit platform is null. Pack versioning is on by default when durable Mongo is configured — unset does not mean off.

## Decision

Continue install without versions, or leave Magit enabled (default) with durable Mongo?

## Signals

- 503 MAGIT_UNAVAILABLE
- Studio banner: pack versioning disabled via METADATA_MAGIT=0
- Studio Save version control hidden

## Paths

### Install without pack versions

**When:** Live metadata change is needed now and Magit is intentionally off

Checksum install path remains available.

Guides: `validate-install-pack`

### Keep Magit versioning (default)

**When:** Durable Mongo is configured and Magit was not disabled with METADATA_MAGIT=0

Versions, stage, restore, and publish are available.

Guides: `save-pack-version`, `stage-proposal`
