---
id: "review-intelligence-proposal"
type: "guide"
title: "Review an intelligence proposal without auto-install"
summary: "Open a proposal, validate impact, and leave install explicit."
why: "Proposals must never silently change effective metadata."
audiences: ["builders", "developers"]
related: ["intelligence-proposals", "explicit-metadata-installation", "pack-versioning", "stage-proposal"]
conceptIds: ["intelligence-proposals", "explicit-metadata-installation", "pack-versioning"]
exampleIds: ["metadata-pack-install", "intelligence-proposal-review"]
invariants: ["Intelligence proposals never auto-install"]
confirmationRequired: true
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Review an intelligence proposal without auto-install

## How to

Open a proposal, validate impact, and leave install explicit.

## Why this path

Proposals must never silently change effective metadata.

## Use this when

- An intelligence proposal is pending review

## Do not use this when

- You intend to install a pack (use validate-install-pack or stage-proposal then install)

## Invariants

- Intelligence proposals never auto-install

## Steps

1. **Open the proposal and summary of changes** — Diff visible
2. **Validate without installing (optional: Stage version for a Magit snapshot)** — Validation result known; optional staged commit
3. **Approve, reject, or defer — install only via explicit pack install / Install staged** — Decision recorded; metadata unchanged unless install follows

## Verification

- Effective metadata unchanged until explicit install

## What is

- [`intelligence-proposals`](../concepts/intelligence-proposals.md)
- [`explicit-metadata-installation`](../concepts/explicit-metadata-installation.md)
- [`pack-versioning`](../concepts/pack-versioning.md)

## Examples

- [`metadata-pack-install`](../examples/metadata-pack-install.md)
- [`intelligence-proposal-review`](../examples/intelligence-proposal-review.md)
