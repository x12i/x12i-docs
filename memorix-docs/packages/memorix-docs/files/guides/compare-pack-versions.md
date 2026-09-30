---
id: "compare-pack-versions"
type: "guide"
title: "Compare pack versions"
summary: "Diff two Magit commits (or live/HEAD) and review kind/id/field changes before restore or publish."
why: "Operators need a readable change list before promoting or rolling back."
audiences: ["builders", "developers"]
related: ["pack-versioning"]
conceptIds: ["pack-versioning"]
invariants: ["Diff is read-only", "Clients use HTTP only"]
confirmationRequired: false
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Compare pack versions

## How to

Diff two Magit commits (or live/HEAD) and review kind/id/field changes before restore or publish.

## Why this path

Operators need a readable change list before promoting or rolling back.

## Use this when

- You need to see what changed between two pack versions before restore or publish

## Do not use this when

- You intend to change live metadata — use restore-pack-version or publish-pack-release

## Invariants

- Diff is read-only
- Clients use HTTP only

## Steps

1. **Open Design → Pack versions (or Versions in an edit dialog)** — History visible
2. **Select from / to (commits, or live / HEAD)** — Compare range chosen
3. **Review kind / id / change rows and field details (or POST /api/metadata/diff)** — Change list understood

## Verification

- Diff response lists kind/id/change (and optional fields/labels)
- Live metadata unchanged

## What is

- [`pack-versioning`](../concepts/pack-versioning.md)
