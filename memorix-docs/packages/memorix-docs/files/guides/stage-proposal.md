---
id: "stage-proposal"
type: "guide"
title: "Stage an intelligence proposal as a pack version"
summary: "Save a Magit version from a proposal draft without changing live metadata; install explicitly afterward."
why: "Propose never goes live; stage creates a reviewable version; install is a separate confirm."
audiences: ["builders", "developers"]
related: ["pack-versioning", "intelligence-proposals", "explicit-metadata-installation"]
conceptIds: ["pack-versioning", "intelligence-proposals", "explicit-metadata-installation"]
invariants: ["Stage does not change live metadata", "Install requires confirm:true"]
confirmationRequired: false
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Stage an intelligence proposal as a pack version

## How to

Save a Magit version from a proposal draft without changing live metadata; install explicitly afterward.

## Why this path

Propose never goes live; stage creates a reviewable version; install is a separate confirm.

## Use this when

- Pack versioning is enabled (default with durable Mongo; METADATA_MAGIT=0 disables)
- You have a proposal id and want a version before promote

## Do not use this when

- You intend to change live metadata without a staged commit — use validate-install-pack instead

## Invariants

- Stage does not change live metadata
- Install requires confirm:true

## Steps

1. **Open the proposal (Studio Intelligence or GET /api/intelligence/proposals/:id)** — Draft summary visible
2. **Stage version (POST /api/metadata/proposals/:id/stage or Studio Stage version)** — commit + validation returned; installed: false
3. **Review commit and validation before promote** — Ready to install or discard
4. **Install staged with confirm:true + commit + proposalId** — Live metadata updated; lineage source proposal-install

## Verification

- After stage, raw/effective metadata still lacks the draft until install
- After install, ledger source is proposal-install and magitCommit matches the staged commit

## What is

- [`pack-versioning`](../concepts/pack-versioning.md)
- [`intelligence-proposals`](../concepts/intelligence-proposals.md)
- [`explicit-metadata-installation`](../concepts/explicit-metadata-installation.md)
