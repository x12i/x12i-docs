---
id: "apply-mapping-transform"
type: "guide"
title: "Apply a mapping transform to content"
summary: "Select and run a mapping so payload fields land in the target shape."
why: "Wrong or missing mappings break ingest and composition."
audiences: ["developers"]
related: ["mappings-transforms", "raw-records"]
conceptIds: ["mappings-transforms", "raw-records"]
exampleIds: ["memorix-record-envelope", "raw-vs-composed", "mapping-transform-sample"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Apply a mapping transform to content

## How to

Select and run a mapping so payload fields land in the target shape.

## Why this path

Wrong or missing mappings break ingest and composition.

## Use this when

- Configuring transforms between content shapes

## Steps

1. **Select the mapping definition** — Mapping known
2. **Apply transform to sample input** — Output matches target schema

## Verification

- Transformed payload validates against target content type

## What is

- [`mappings-transforms`](../concepts/mappings-transforms.md)
- [`raw-records`](../concepts/raw-records.md)

## Examples

- [`memorix-record-envelope`](../examples/memorix-record-envelope.md)
- [`raw-vs-composed`](../examples/raw-vs-composed.md)
- [`mapping-transform-sample`](../examples/mapping-transform-sample.md)
