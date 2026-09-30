---
id: "sources-and-memory"
type: "concept"
title: "Sources and Memory"
summary: "Sources feed Memory; Memory holds durable product records."
problem: "Without a clear boundary, pipelines and storage blur."
why: "Separating ingest from durable memory keeps provenance and retries understandable."
mentalModel: "Source → validated content → Memory record."
audiences: ["developers", "builders"]
related: ["raw-records"]
guideIds: ["trace-source-to-memory"]
exampleIds: ["source-to-memory-flow"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Sources and Memory

## What is

Sources feed Memory; Memory holds durable product records.

## Problem

Without a clear boundary, pipelines and storage blur.

## Why

Separating ingest from durable memory keeps provenance and retries understandable.

## Mental model

Source → validated content → Memory record.

## How it works

Source → validated content → Memory record.

## How to

- [`trace-source-to-memory`](../guides/trace-source-to-memory.md)

## Examples

- [`source-to-memory-flow`](../examples/source-to-memory-flow.md)

## Related

- `raw-records`
