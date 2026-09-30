---
id: "inspect-agent-inheritance"
type: "guide"
title: "Inspect agent inheritance and effective definitions"
summary: "Confirm parent contributions before relying on local agent files."
why: "Local files alone hide oldest-parent-first resolution."
audiences: ["developers", "builders"]
prerequisites: ["apply-scope"]
related: ["agents-inheritance", "effective-metadata"]
conceptIds: ["agents-inheritance", "effective-metadata"]
exampleIds: ["agent-inheritance-chain", "effective-metadata-view"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Inspect agent inheritance and effective definitions

## How to

Confirm parent contributions before relying on local agent files.

## Why this path

Local files alone hide oldest-parent-first resolution.

## Use this when

- Debugging missing or conflicting agent definitions

## Do not use this when

- You only need to select org/agent scope

## Steps

1. **Open the agent and its parent chain** — Parents listed oldest-first
2. **Compare local files to effective metadata** — Inherited contributions visible

## Verification

- Effective view matches expected inheritance

## What is

- [`agents-inheritance`](../concepts/agents-inheritance.md)
- [`effective-metadata`](../concepts/effective-metadata.md)

## Examples

- [`agent-inheritance-chain`](../examples/agent-inheritance-chain.md)
- [`effective-metadata-view`](../examples/effective-metadata-view.md)
