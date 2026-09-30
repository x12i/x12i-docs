---
id: "relationship-traversal"
type: "diagram"
title: "Relationship definition to traversal"
summary: "Definition versus stored reference; forward/inverse; resolved versus unresolved."
why: "Prevents treating definitions as edges."
diagramType: "flow"
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Relationship definition to traversal

Definition versus stored reference; forward/inverse; resolved versus unresolved.

## Why

Prevents treating definitions as edges.

## How to read

Definition enables references; traversal yields resolved or unresolved targets.

## Text alternative

A relationship definition enables stored references. Traversal may go forward or inverse and can return resolved or unresolved targets.

## Nodes

- **Definition** (`def`)
- **Stored ref** (`ref`)
- **Forward** (`fwd`)
- **Inverse** (`inv`)
- **Resolved** (`resolved`)
- **Unresolved** (`unresolved`)

## Edges

- def → ref
- ref → fwd
- ref → inv
- fwd → resolved
- fwd → unresolved
