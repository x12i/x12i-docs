---
id: "trace-source-to-memory"
type: "guide"
title: "Trace content from a Source into Memory"
summary: "Follow ingest from Source validation into a durable Memory record."
why: "Separating ingest from storage keeps provenance and retries clear."
audiences: ["developers", "builders"]
related: ["sources-and-memory", "raw-records"]
conceptIds: ["sources-and-memory", "raw-records"]
exampleIds: ["memorix-record-envelope", "raw-vs-composed", "source-to-memory-flow"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Trace content from a Source into Memory

## How to

Follow ingest from Source validation into a durable Memory record.

## Why this path

Separating ingest from storage keeps provenance and retries clear.

## Use this when

- Debugging missing Memory records after ingest

## Steps

1. **Identify the Source and payload** — Source known
2. **Confirm validation succeeded** — Validated content
3. **Locate the Memory record by identity** — Durable record found

## Verification

- Record provenance points back to the Source

## What is

- [`sources-and-memory`](../concepts/sources-and-memory.md)
- [`raw-records`](../concepts/raw-records.md)

## Examples

- [`memorix-record-envelope`](../examples/memorix-record-envelope.md)
- [`raw-vs-composed`](../examples/raw-vs-composed.md)
- [`source-to-memory-flow`](../examples/source-to-memory-flow.md)
