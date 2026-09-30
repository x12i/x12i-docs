---
id: "save-pack-version"
type: "guide"
title: "Save a pack version without installing"
summary: "Record an org pack snapshot with a message; confirm live metadata is unchanged."
why: "Builders need history before promote; save must never silently go live."
audiences: ["builders", "developers"]
related: ["pack-versioning", "explicit-metadata-installation"]
conceptIds: ["pack-versioning", "explicit-metadata-installation"]
exampleIds: ["metadata-pack-install", "pack-version-save-not-install"]
invariants: ["Save version does not change effective metadata", "Magit stays server-side; clients use HTTP only"]
confirmationRequired: false
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Save a pack version without installing

## How to

Record an org pack snapshot with a message; confirm live metadata is unchanged.

## Why this path

Builders need history before promote; save must never silently go live.

## Use this when

- Pack versioning is enabled (default with durable Mongo; METADATA_MAGIT=0 disables)
- You want a named snapshot before install

## Do not use this when

- You intend to make the pack live — use install instead

## Invariants

- Save version does not change effective metadata
- Magit stays server-side; clients use HTTP only

## Steps

1. **Choose a short version message** — Message ready
2. **POST /api/metadata/versions (or Studio Save version)** — Version saved; 503 MAGIT_UNAVAILABLE if disabled
3. **GET /api/metadata/versions?agentId=…** — New entry appears in history
4. **Confirm effective metadata unchanged** — Runtime still on previous install

## Verification

- History lists the new message
- Effective metadata unchanged until install

## What is

- [`pack-versioning`](../concepts/pack-versioning.md)
- [`explicit-metadata-installation`](../concepts/explicit-metadata-installation.md)

## Examples

- [`metadata-pack-install`](../examples/metadata-pack-install.md)
- [`pack-version-save-not-install`](../examples/pack-version-save-not-install.md)
