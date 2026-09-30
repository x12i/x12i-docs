---
id: "docify-dual-audience"
type: "diagram"
title: "One library, two consumption surfaces"
summary: "Explicitly authored content becomes a human website and an agent knowledge package."
why: "Humans and agents share one source model without forked facts."
diagramType: "flow"
audiences: ["developers", "builders"]
related: ["explicit-authoring", "open-markdown"]
packageVersion: "1.7.0"
updatedAt: "2026-08-05T09:51:16.933Z"
---
# One library, two consumption surfaces

Explicitly authored content becomes a human website and an agent knowledge package.

## Why

Humans and agents share one source model without forked facts.

## How to read

Follow arrows from authored sources to human and agent outputs.

## Text alternative

Authors write books, concepts, guides, diagrams, and data files. Docify validates and builds a website for humans and Markdown indexes, packs, and an SDK for agents.

## Nodes

- **Authors** (`authors`): Humans or agents write explicit knowledge
- **Validate** (`validate`): Schemas, links, a11y metadata
- **Website** (`web`): Human consumption
- **Agent package** (`agent`): INDEX, SEARCH, Markdown, SDK

## Edges

- authors → validate (declare)
- validate → web (render)
- validate → agent (pack)

## Key takeaways

- Authors own product truth
- Docify never scans the product repository
- Open Markdown is the agent baseline

## Mermaid source

```mermaid
flowchart LR
  authors[Authors] --> validate[Validate]
  validate --> web[Website]
  validate --> agent[Agent package]

```
