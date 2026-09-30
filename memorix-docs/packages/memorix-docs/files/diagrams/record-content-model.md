---
id: "record-content-model"
type: "diagram"
title: "Record and content model"
summary: "Record identity relates to object type, content type, category, raw, snapshots, and composition."
why: "Keeps identity and payload axes distinct."
diagramType: "entity-relationship"
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Record and content model

Record identity relates to object type, content type, category, raw, snapshots, and composition.

## Why

Keeps identity and payload axes distinct.

## How to read

Center on the record; spokes are model axes and views.

## Text alternative

A record identity has an object type, content type, and data category. Raw content and snapshots are content instances that can be composed for the same subject.

## Nodes

- **Record identity** (`record`)
- **Object type** (`object`)
- **Content type** (`content`)
- **Data category** (`category`)
- **Raw** (`raw`)
- **Snapshot** (`snap`)
- **Composition** (`compose`)

## Edges

- record → object
- record → content
- record → category
- record → raw
- record → snap
- raw → compose
- snap → compose
