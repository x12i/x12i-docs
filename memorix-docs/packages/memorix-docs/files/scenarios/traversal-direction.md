---
id: "traversal-direction"
type: "scenario"
title: "Relationship traversal direction and expansion"
summary: "Choose forward/inverse and expanded/unexpanded handling."
audiences: ["developers"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Relationship traversal direction and expansion

## Situation

Caller must traverse a relationship and pick direction/expansion.

## Decision

Which direction and expansion?

## Paths

### Forward

**When:** Following the definition's forward semantics

Guides: `define-traverse-relationship`

### Inverse

**When:** Need inbound links

Guides: `define-traverse-relationship`
