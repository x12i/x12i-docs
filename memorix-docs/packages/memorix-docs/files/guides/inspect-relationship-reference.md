---
id: "inspect-relationship-reference"
type: "guide"
title: "Inspect a stored relationship reference"
summary: "Read a relationship reference and distinguish it from the definition."
why: "Operators confuse metadata definitions with stored four-field refs."
audiences: ["developers"]
related: ["relationship-references", "relationship-definitions"]
conceptIds: ["relationship-references", "relationship-definitions"]
exampleIds: ["relationship-def-and-ref"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Inspect a stored relationship reference

## How to

Read a relationship reference and distinguish it from the definition.

## Why this path

Operators confuse metadata definitions with stored four-field refs.

## Use this when

- Debugging traversal or unresolved targets

## Steps

1. **Open the stored relationship reference** — Four fields visible
2. **Compare to the relationship definition** — Definition vs instance clear

## Verification

- Reference fields match the intended definition id

## What is

- [`relationship-references`](../concepts/relationship-references.md)
- [`relationship-definitions`](../concepts/relationship-definitions.md)

## Examples

- [`relationship-def-and-ref`](../examples/relationship-def-and-ref.md)
