---
id: "publish-pack-release"
type: "guide"
title: "Publish a named pack release set"
summary: "Promote one Magit commit to live for one or more agents under a shared release name; failure rolls back applied agents."
why: "Named releases need atomic multi-agent apply without Magit jargon in the builder UX."
audiences: ["builders", "developers"]
related: ["pack-versioning", "explicit-metadata-installation"]
conceptIds: ["pack-versioning", "explicit-metadata-installation"]
invariants: ["Publish requires confirm:true", "Multi-agent failure restores priors"]
confirmationRequired: true
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Publish a named pack release set

## How to

Promote one Magit commit to live for one or more agents under a shared release name; failure rolls back applied agents.

## Why this path

Named releases need atomic multi-agent apply without Magit jargon in the builder UX.

## Use this when

- You are promoting a named release for one or more agents in scope

## Do not use this when

- You only need a single-agent install without a release name — use validate-install-pack

## Invariants

- Publish requires confirm:true
- Multi-agent failure restores priors

## Steps

1. **Save or stage versions so the tip commit includes each agent pack** — Tip commit ready
2. **Open Pack versions → Publish; name release; select agents; review plan** — Plan summary understood
3. **Confirm publish (or POST /api/metadata/publish with confirm, release, commit, agentIds)** — Agents live; ledger shares magitRelease

## Verification

- Ledger entries share magitRelease
- On failure, already-applied agents are restored to prior packs

## What is

- [`pack-versioning`](../concepts/pack-versioning.md)
- [`explicit-metadata-installation`](../concepts/explicit-metadata-installation.md)
