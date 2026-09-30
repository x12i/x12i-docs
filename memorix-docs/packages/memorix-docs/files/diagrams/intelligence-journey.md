---
id: "intelligence-journey"
type: "diagram"
title: "Intelligence journey"
summary: "Evidence can yield analysis, decision, and proposals that still require explicit install."
why: "Keeps human confirmation on runtime-changing actions."
diagramType: "flow"
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Intelligence journey

Evidence can yield analysis, decision, and proposals that still require explicit install.

## Why

Keeps human confirmation on runtime-changing actions.

## How to read

Proposals do not skip the install confirmation gate.

## Text alternative

Source and content evidence can produce analysis and a decision. An intelligence proposal may follow but requires explicit human-controlled installation or operational action.

## Nodes

- **Evidence** (`evidence`)
- **Analysis** (`analysis`)
- **Decision** (`decision`)
- **Proposal** (`proposal`)
- **Explicit action** (`install`)

## Edges

- evidence → analysis
- analysis → decision
- decision → proposal
- proposal → install (confirm)
