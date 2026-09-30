---
id: "choose-content-type"
type: "scenario"
title: "Choose the right Docify content type"
summary: "Pick Concept (What is…), Guide (How to…), scenario, journey, tutorial, example, or reference from the reader goal."
audiences: ["developers", "builders"]
invariants: ["Do not invent unsupported actions from a broad why statement"]
packageVersion: "1.7.0"
updatedAt: "2026-08-05T09:51:16.933Z"
---
# Choose the right Docify content type

## Situation

An agent is asked to document a product behavior and is unsure which file to create.

## Decision

Which Docify content type fits this goal?

## Signals

- Need a definition and why (What is…)
- Need a bounded production procedure (How to…)
- Need a full topic cluster (What is + How to + Examples)
- Need branching on observed state
- Need safe rehearsal with sample data

## Paths

### Author a Concept (What is…)

**When:** The reader needs what it is and why it exists

Concepts carry mental models and hub the topic cluster.

Guides: `scaffold-concept`, `author-a-topic-cluster`

### Author a Guide (How to…)

**When:** The reader needs a bounded task with verification

Guides are normative procedures; link conceptIds to the What-is hub.

Guides: `author-a-topic-cluster`

### Author a full topic cluster

**When:** Documenting a first-class product thing end-to-end

Every thing needs What is + How to + Examples with typed links.

Guides: `author-a-topic-cluster`

### Author a tutorial

**When:** The goal is learning with sample data and reset

Tutorials teach; production guides remain usable without them.

Guides: _none_

## Escalation

If product truth is unclear, stop and ask the product owners — do not infer from source.
