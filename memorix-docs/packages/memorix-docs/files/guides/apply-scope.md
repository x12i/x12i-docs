---
id: "apply-scope"
type: "guide"
title: "Select and apply organization/agent scope"
summary: "Set the workspace scope before reading or writing."
why: "Wrong scope violates isolation."
audiences: ["builders", "developers"]
related: ["org-agent-scope"]
conceptIds: ["org-agent-scope"]
exampleIds: ["org-agent-scope-selection"]
invariants: ["Do not mutate another organization's data"]
confirmationRequired: false
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Select and apply organization/agent scope

## How to

Set the workspace scope before reading or writing.

## Why this path

Wrong scope violates isolation.

## Use this when

- Entering Studio or an API session

## Do not use this when

- You already confirmed the active scope matches the task

## Invariants

- Do not mutate another organization's data

## Steps

1. **Choose organization** — Org selected
2. **Choose agent** — Agent selected
3. **Apply scope** — UI/API uses that scope

## Verification

- Subsequent reads show the expected workspace

## What is

- [`org-agent-scope`](../concepts/org-agent-scope.md)

## Examples

- [`org-agent-scope-selection`](../examples/org-agent-scope-selection.md)
