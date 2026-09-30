# Connector Framework — Builders

**Audience:** Studio operators configuring sources, streams, and Memory pulls that use framework connectors.  
**Twin:** [Developers version](../developers/BOOK.md)  
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]`.  
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md)  
**Status:** Operator guide for connector-backed sources. Deterministic fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **plain-language** model — what a connector owns vs what Memorix owns.
2. Walk **sources → streams → Pull** in Studio with the correct scope bar.
3. Treat credentials as **references**, never pasted secrets.
4. Implementation details → [developers twin](../developers/BOOK.md).

---

## The central idea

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

## 1. What a connector is for operators

Connectors are **versioned packages** that know how to call a provider. You do **not** run workflow steps by hand. You configure the source, then run **Pull** (on demand or on a schedule).

Memorix:

- Lands exact raw
- Advances checkpoints only after a successful page land
- Prevents overlapping pulls when fenced
- Keeps run history and quarantine

Connectors:

- Call provider APIs in the right order
- Propose checkpoint candidates
- Map provider errors into sanitized categories

---

## 2. Sources, streams, and pulls

1. Set scope: fresh `sandbox*` + agent `opx`.
2. Install / select the connector version on the source.
3. Confirm **streams** show in Design (stream id, object type, checkpoint method).
4. Run **Operate → Memory → Pull** (or rely on the schedule).
5. Inspect raw landing and run status — not business snapshots yet.
6. Let a **pipeline** promote raw to snapshots / siblings when ready.

Knowledge vs context modes still apply: both land raw; retention differs.

---

## 3. Credentials without secrets in source defs

- Sources name a **`credentialRef`** (or profile), not passwords.
- Production uses **Credorix** so connectors receive purpose-bound capabilities, not secret bags.
- Never paste tokens into source JSON, Studio free-text fields meant for display, or run notes.

If Pull fails with auth errors, fix the Credorix / credential binding — do not ask the connector author for a hard-coded token.

---

## 4. What builders do not do

- Do not invent per-endpoint operator actions for a multi-step provider workflow.
- Do not expect the connector to write snapshots or start pipelines.
- Do not reset checkpoints casually in shared orgs — use a fresh `sandbox*` to experiment.
- Do not call Mongo or bypass Memory for “just this one import.”
- Do not expect Studio **Simulation** to invent a second mock server — simulation uses `@x12i/api-simulator` (developers book §10).

---

## Related

- [Relationships & Memory (builders)](../../06-relationships-and-memory/builders/BOOK.md)
- [Workflow & Studio (builders)](../../09-workflow-and-studio/builders/BOOK.md)
- [Developers twin](../developers/BOOK.md)
