---
id: "people-union-diagram"
type: "diagram"
title: "People abstract union"
summary: "Employees and contractors bind into the People abstract projection."
why: "Shows virtual union without stored merged rows."
diagramType: "relationship-map"
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# People abstract union

Employees and contractors bind into the People abstract projection.

## Why

Shows virtual union without stored merged rows.

## How to read

Concrete types feed bindings into People.

## Text alternative

Employees and contractors are bound into the People abstract. Combined reads return concrete members under the People projection.

## Nodes

- **employees** (`employees`)
- **contractors** (`contractors`)
- **Bindings** (`bindings`)
- **People** (`people`)

## Edges

- employees → bindings
- contractors → bindings
- bindings → people (project)
