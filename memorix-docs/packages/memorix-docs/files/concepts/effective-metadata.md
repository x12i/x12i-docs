---
id: "effective-metadata"
type: "concept"
title: "Effective metadata"
summary: "The resolved definitions after inheritance and installation."
problem: "Authors confuse source files with what the runtime actually uses."
why: "Readers and writers must see the effective model before mutating data."
mentalModel: "Installed + inherited → effective."
audiences: ["developers", "builders"]
prerequisites: ["explicit-metadata-installation", "agents-inheritance"]
related: ["org-agent-scope", "pack-versioning"]
guideIds: ["inspect-effective-metadata", "inspect-agent-inheritance"]
exampleIds: ["agent-inheritance-chain", "effective-metadata-view"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Effective metadata

## What is

The resolved definitions after inheritance and installation.

## Problem

Authors confuse source files with what the runtime actually uses.

## Why

Readers and writers must see the effective model before mutating data.

## Mental model

Installed + inherited → effective.

## How it works

Installed + inherited → effective.

## How to

- [`inspect-effective-metadata`](../guides/inspect-effective-metadata.md)
- [`inspect-agent-inheritance`](../guides/inspect-agent-inheritance.md)

## Examples

- [`agent-inheritance-chain`](../examples/agent-inheritance-chain.md)
- [`effective-metadata-view`](../examples/effective-metadata-view.md)

## Related

- `org-agent-scope`
- `pack-versioning`
