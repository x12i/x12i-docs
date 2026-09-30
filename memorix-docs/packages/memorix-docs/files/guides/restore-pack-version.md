---
id: "restore-pack-version"
type: "guide"
title: "Restore a previous pack version"
summary: "Roll live metadata back to a saved Magit commit with explicit confirm."
why: "Builders need a safe undo after a bad install without rewriting subject data."
audiences: ["builders", "developers"]
related: ["pack-versioning", "explicit-metadata-installation"]
conceptIds: ["pack-versioning", "explicit-metadata-installation"]
invariants: ["Restore requires confirm:true", "Subject data is not versioned by Magit"]
confirmationRequired: true
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Restore a previous pack version

## How to

Roll live metadata back to a saved Magit commit with explicit confirm.

## Why this path

Builders need a safe undo after a bad install without rewriting subject data.

## Use this when

- A prior pack version should become live again

## Do not use this when

- You only want to inspect differences — use compare-pack-versions

## Invariants

- Restore requires confirm:true
- Subject data is not versioned by Magit

## Steps

1. **List versions (Design → Pack versions or GET /api/metadata/versions)** — History listed
2. **Compare first if unsure (POST /api/metadata/diff)** — Target commit chosen
3. **Restore (Studio Restore or POST /api/metadata/rollback with confirm + commit)** — Live pack matches the chosen commit
4. **Verify lineage on GET /api/metadata/raw** — magitCommit matches restored tip

## Verification

- Effective metadata matches the restored pack
- Lineage magitCommit equals the restored commit

## What is

- [`pack-versioning`](../concepts/pack-versioning.md)
- [`explicit-metadata-installation`](../concepts/explicit-metadata-installation.md)
