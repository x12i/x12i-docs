---
id: "intelligence-proposals"
type: "concept"
title: "Intelligence proposals"
summary: "Intelligence may propose metadata or actions but never auto-installs them."
problem: "Silent installation would violate reviewability."
why: "Humans remain the confirmation boundary for runtime-changing packs."
mentalModel: "Propose → stage version (optional) → review → explicit install or reject."
audiences: ["builders", "developers"]
prerequisites: ["explicit-metadata-installation"]
related: ["explicit-metadata-installation", "pack-versioning"]
guideIds: ["review-intelligence-proposal", "stage-proposal"]
exampleIds: ["intelligence-proposal-review"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Intelligence proposals

## What is

Intelligence may propose metadata or actions but never auto-installs them.

## Problem

Silent installation would violate reviewability.

## Why

Humans remain the confirmation boundary for runtime-changing packs.

## Mental model

Propose → stage version (optional) → review → explicit install or reject.

## How it works

Propose → stage version (optional) → review → explicit install or reject.

## How to

- [`review-intelligence-proposal`](../guides/review-intelligence-proposal.md)
- [`stage-proposal`](../guides/stage-proposal.md)

## Examples

- [`intelligence-proposal-review`](../examples/intelligence-proposal-review.md)

## Related

- `explicit-metadata-installation`
- `pack-versioning`
