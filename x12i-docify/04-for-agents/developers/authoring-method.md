# Agent authoring method (Docify)

Docify does **not** invent product truth. When you document a product:

1. Read only material explicitly supplied or authorized for the task.
2. Identify audiences and their questions.
3. Choose the content type (table below).
4. For each first-class **thing**, author a **topic cluster**: Concept (What is…) + Guide (How to…) + Examples.
5. Write explanation **tiers**: glance → what/why → mental model → how it works / steps → examples → boundaries.
6. Declare `guideIds` / `conceptIds` / `exampleIds`, prerequisites, related ids, invariants, and confirmation boundaries.
7. Run `docify validate` (and `docify gaps`); use `--strict-topics` when clusters must be complete. Preview the site.

## Content-type selection

| Goal | Type | Intent name |
|---|---|---|
| What is it / why does it exist? | **Concept** | What is… (topic hub) |
| Bounded production procedure | **Guide** | How to… |
| State + evidence → which path? | Scenario | — |
| End-to-end outcome across stages | Use-case journey | — |
| Learn safely with sample data | Tutorial | — |
| Options + recommended default | Decision | — |
| Verified snippet for a topic | Example | Evidence |
| Short term definition | Glossary | What is (term) |
| Exact names / fields / operations | Reference / API | — |
| Visual model of authored meaning | Diagram | — |

## Topic cluster (required shape)

Every Concept that documents a product thing should declare:

- `guideIds` — related How-to guides
- `exampleIds` — verified examples
- Tier fields: `problem`, `why`, `mentalModel` (and ideally `howItWorks`)

Every Guide should declare `conceptIds` back to the What-is hub.

```bash
docify gaps .                 # cluster matrix
docify validate --strict-topics
```

## Explanation tiers

| Tier | Intent | Concept | Guide |
|---|---|---|---|
| 0 Glance | INDEX / SEARCH | title, summary | title, summary |
| 1 What is | Meaning + why | problem, why | why, useWhen |
| 2 Mental model | Compressed picture | mentalModel | startingState / outcome |
| 3 Depth | Mechanism / procedure | howItWorks | steps, verification |
| 4 Evidence | Proof | exampleIds, diagramIds | exampleIds |
| 5 Boundaries | Safety | invariants, whenNotToUse | recovery, confirmationRequired |

## Agent use of “why”

Rationale helps you select paths and preserve invariants. It does **not** authorize inventing unsupported actions. Constraints, permissions, verification, and `confirmationRequired` remain binding.

## Scaffolds

```bash
docify scaffold concept my-concept
docify scaffold guide my-guide
docify scaffold scenario my-scenario
docify scaffold diagram my-flow
docify validate
docify gaps
```

## Accessibility checklist

- Diagrams: summary, why, howToRead, textAlternative, valid node/edge ids
- Visuals: alt, caption, whatToNotice, whyItMatters
- Guides: verification + confirmation boundaries when mutating
- No information only in color, hover, or screenshots
