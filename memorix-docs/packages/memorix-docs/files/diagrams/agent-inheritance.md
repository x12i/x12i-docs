---
id: "agent-inheritance"
type: "diagram"
title: "Agent inheritance"
summary: "Parent and child agents resolve into effective definitions."
why: "Explains why Studio shows effective results, not only local files."
diagramType: "hierarchy"
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Agent inheritance

Parent and child agents resolve into effective definitions.

## Why

Explains why Studio shows effective results, not only local files.

## How to read

Parents contribute first; children may replace or add.

## Text alternative

Parent agent definitions flow to a child agent; the effective model is what runtime uses after resolution.

## Nodes

- **Parent agent** (`parent`)
- **Child agent** (`child`)
- **Effective definitions** (`effective`)

## Edges

- parent → child (inherit)
- child → effective (resolve)
