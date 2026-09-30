# Operate a connector-backed source in Studio

> **Use case id:** `operate-connector-source`
> **Goal:** Configure streams and run Memory Pulls without per-endpoint actions or pasted secrets.
> **Audiences:** builders
> **Tags:** connectors, studio, memory

## Reading path

1. **Connector Framework** (builders) → chapters: `the-central-idea`, `2-sources-streams-and-pulls`, `3-credentials-without-secrets-in-source-defs`

## From: Connector Framework — The central idea

> **A connector talks to the provider. Memorix remembers exact raw pages and safe checkpoints. Pipelines turn raw into business content.**

| You see | Meaning |
|---|---|
| Source + connector version | Which provider workflow is installed |
| Streams | Stable collection lanes with checkpoint method |
| Memory Pull | One source-level run — not per-endpoint buttons |
| Raw records | Exact provider payloads (`*-raw`) |
| Quarantine / partial | Something failed or was deferred without inventing success |

Always use a fresh **`sandbox*`** org with agent **`opx`**.

---

## From: Connector Framework — 2. Sources, streams, and pulls

1. Set scope: fresh `sandbox*` + agent `opx`.
2. Install / select the connector version on the source.
3. Confirm **streams** show in Design (stream id, object type, checkpoint method).
4. Run **Operate → Memory → Pull** (or rely on the schedule).
5. Inspect raw landing and run status — not business snapshots yet.
6. Let a **pipeline** promote raw to snapshots / siblings when ready.

Knowledge vs context modes still apply: both land raw; retention differs.

---

## From: Connector Framework — 3. Credentials without secrets in source defs

- Sources name a **`credentialRef`** (or profile), not passwords.
- Production uses **Credorix** so connectors receive purpose-bound capabilities, not secret bags.
- Never paste tokens into source JSON, Studio free-text fields meant for display, or run notes.

If Pull fails with auth errors, fix the Credorix / credential binding — do not ask the connector author for a hard-coded token.

---

## Also see

- **Relationships & Memory** (`06-relationships-and-memory`) — Exact Memory ingest and relationship engine links — never associated* payloads on records.
- **Workflow & Studio** (`09-workflow-and-studio`) — Design · Operate · Explore — scope bar ≡ headers, workflow siblings, embedding guidance. Builders primary.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
