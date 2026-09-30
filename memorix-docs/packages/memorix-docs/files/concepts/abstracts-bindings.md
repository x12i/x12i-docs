---
id: "abstracts-bindings"
type: "concept"
title: "Abstracts and bindings"
summary: "An abstract is a virtual union projected through bindings — not stored rows."
problem: "Callers otherwise duplicate union queries across concrete types."
why: "Abstracts give stable read models without denormalizing storage."
mentalModel: "Bindings map concrete members into an abstract projection."
audiences: ["developers", "builders"]
related: ["people-union"]
next: ["people-union"]
guideIds: ["bind-abstract-view"]
exampleIds: ["abstract-binding-config"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Abstracts and bindings

## What is

An abstract is a virtual union projected through bindings — not stored rows.

## Problem

Callers otherwise duplicate union queries across concrete types.

## Why

Abstracts give stable read models without denormalizing storage.

## Mental model

Bindings map concrete members into an abstract projection.

## How it works

Bindings map concrete members into an abstract projection.

## How to

- [`bind-abstract-view`](../guides/bind-abstract-view.md)

## Examples

- [`abstract-binding-config`](../examples/abstract-binding-config.md)

## Related

- `people-union`
