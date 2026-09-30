---
id: "metadata-lifecycle"
type: "diagram"
title: "Metadata lifecycle"
summary: "Pack → optional save/stage version → validate → explicit install → effective resolution → runtime; proposals stage then install explicitly."
why: "Separates proposal, stage, approval, optional pack snapshot, installation, and use."
diagramType: "flow"
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Metadata lifecycle

Pack → optional save/stage version → validate → explicit install → effective resolution → runtime; proposals stage then install explicitly.

## Why

Separates proposal, stage, approval, optional pack snapshot, installation, and use.

## How to read

Follow the solid path; save/stage version is a side snapshot (not live); proposals stage then join install only with confirm.

## Text alternative

A metadata pack may be saved or staged as a non-live version, then validated and explicitly installed, resolved into the effective model, and consumed at runtime. Intelligence proposals stage a Magit version then require explicit install — never auto-install. Save/stage alone does not change effective metadata. Multi-agent publish shares a release name and rolls back on failure.

## Nodes

- **Pack** (`pack`)
- **Save version** (`saveVersion`)
- **Stage proposal** (`stage`)
- **Validate** (`validate`)
- **Explicit install** (`install`)
- **Publish release set** (`publish`)
- **Effective** (`effective`)
- **Runtime** (`runtime`)
- **Intelligence proposal** (`proposal`)

## Edges

- pack → saveVersion (snapshot, not live)
- pack → validate (check)
- validate → install (confirm)
- install → effective (resolve)
- effective → runtime (use)
- proposal → stage (stage ≠ install)
- stage → validate (review)
- saveVersion → publish (named release)
- publish → install (atomic multi-agent)
