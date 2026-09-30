---
id: "choose-subject-view"
type: "scenario"
title: "A caller needs a subject view"
summary: "Choose raw, composition, or abstract based on fidelity needs."
audiences: ["developers"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# A caller needs a subject view

## Situation

UI or API caller needs subject data and is unsure which access method to use.

## Decision

Raw, composed, or abstract?

## Paths

### Raw

**When:** Need original payload/envelope fidelity

Guides: `choose-access-method`

### Composition

**When:** Need same-subject content instances for a UI

Guides: `compose-subject-ui`

### Abstract

**When:** Need a projected union such as People

Guides: `query-people-abstract`
