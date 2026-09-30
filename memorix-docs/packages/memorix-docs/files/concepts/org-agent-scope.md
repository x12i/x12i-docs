---
id: "org-agent-scope"
type: "concept"
title: "Organization and agent scope"
summary: "Scope selects which organization and agent context reads and writes apply to."
problem: "Acting without explicit scope can touch the wrong workspace."
why: "Memorix isolates tenants and agent inheritance behind deliberate scope selection."
mentalModel: "Scope is a workspace lock, not decoration."
audiences: ["developers", "builders"]
related: ["agents-inheritance", "effective-metadata"]
next: ["agents-inheritance"]
guideIds: ["apply-scope"]
exampleIds: ["org-agent-scope-selection"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Organization and agent scope

## What is

Scope selects which organization and agent context reads and writes apply to.

## Problem

Acting without explicit scope can touch the wrong workspace.

## Why

Memorix isolates tenants and agent inheritance behind deliberate scope selection.

## Mental model

Scope is a workspace lock, not decoration.

## How it works

Scope is a workspace lock, not decoration.

## How to

- [`apply-scope`](../guides/apply-scope.md)

## Examples

- [`org-agent-scope-selection`](../examples/org-agent-scope-selection.md)

## Related

- `agents-inheritance`
- `effective-metadata`
