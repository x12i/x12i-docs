# Building Memorix Services — Builders

**Audience:** Studio authors deciding when a service is needed and how to operate it. 
**Twin:** [Developers version](../developers/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Prerequisites:** [Platform overview (builders)](../../00-platform-overview/builders/BOOK.md) · [Metadata (builders)](../../05-metadata-agents-abstracts/builders/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense Studio guide. Deterministic opx fixtures only — **no live AI required**.

---

## How to read this guide

1. Learn **what a service is** in product language.
2. Use the **decision guide** before asking engineering for a new service.
3. Work in Studio: **Design → Pipelines/Services → Operate → Explore**.
4. Always use a fresh `sandbox*` org and agent **`opx`** for drills (Alex, WI-100, PB-2).
5. Deep implementation detail lives in the [developers twin](../developers/BOOK.md).

---

## The central idea

> **Services do the specialized work. Pipelines decide *when*. Memorix writers and the relationship engine decide *what gets stored*.**

A **service** is a named capability the platform can invoke — usually from a **pipeline** step. It may enrich an abstract subject, propose relationship candidates, call a model, or perform an approved external action.

**Agent services speak abstracts only** — Design → Services ports name abstract types (People, WorkItems, Content), never object types or connector package ids. Connector pull/promote workers are a separate `role: "connector"` catalog; concrete Connectors and Object types stay on their Design screens, not on agent Connections.

A service does **not** own scheduling, retries, Mongo access, relationship storage, or metadata install. Those belong to pipelines, Memory, the data plane, the relationship engine, and Studio metadata workflows.

Ops subjects: employee **Alex**, work item **WI-100**, playbook **PB-2**.

---

## 1. What a service is (builder view)

| Need | Service role | Not a service |
|---|---|---|
| Pull playbooks from opx-source | Collect (via Memory connector) | Writing snapshots yourself in Explore |
| Score priority for WI-100 | Enrich | A simple field rename (use a mapping) |
| Suggest People assignment links | Resolve (candidates only) | Hand-editing relationship links |
| Notify an external ops channel | Action | Pasting an API key into a record |
| Draft a narrative for WI-100 | AI job | Expecting live AI for acceptance |

Services do **not** replace mappings, Memory, relationship definitions, or pipelines. They plug into them.

### Bi-directional called services

A remote service may be granted limited Memorix callback access (`memorixAccess`: Explore, Source checkpoints, and/or raw). Memorix issues a server-enforced grant — the worker can fetch during its own multi-step work, then return drafts. It still must not open Mongo or write snapshots itself. Engineering implements this with `@x12i/memorix-sdk/worker` + `/client` (see the [developers twin](../developers/BOOK.md)).

![Services in Design](../screenshots/placeholder-services-design.png)

![Service step in a pipeline](../screenshots/placeholder-service-in-pipeline.png)

---

## 2. Do I need a service?

Ask for a service only when Studio metadata alone cannot:

- call an external system,
- run specialized code,
- execute an AI job with recorded prompts/responses.

Otherwise prefer:

| Prefer | When |
|---|---|
| **Mapping** | Pure field transform (rename, shape, fill from known fields) |
| **Memory source** | Land exact external material as raw |
| **Relationship definition** | Connect different subjects with rules |
| **Pipeline** | Order several steps with retries and run history |
| **Composition** | Same subject, different content types (siblings) |

```text
Pure field transform? → mapping
External source material? → Memory
Connect recordIds by rules? → relationship definition
Ordered retryable work? → pipeline
Custom / remote / AI? → service
```

Full tree: [diagrams/decision-tree.md](../diagrams/decision-tree.md).

### Things that are not services

Object types, content types, mappings, abstract bindings, relationship definitions, schedules, pipelines, workflow content, and the metadata catalog are **platform surfaces**. A service may *use* them; it must not reimplement them.

---

## 3. One model, five roles

Studio shows **one** Services catalog. Roles are labels on that catalog — not five different products.

| Role | Plain meaning | OpX example |
|---|---|---|
| **Collect** | Fetch from outside (read-only toward the source) | Playbook pull for PB-2 |
| **Enrich** | Add or compute fields for an existing subject | Priority for WI-100 |
| **Resolve** | Propose matches / candidates | People → work-item assignment candidates |
| **Action** | Cause an external effect (once, safely) | Approved notification for WI-100 |
| **AI job** | Call a model; store proof; validate output | Narrative draft for WI-100 |

### How roles show up in a healthy run

```text
Memory collect lands PB-2 raw
 → pipeline maps / writes snapshots
 → enrich service proposes WI-100 priority patch
 → write step persists the patch
 → resolve service proposes People ↔ WI-100 candidates
 → relationship engine writes four-field links
 → AI job (recorded) drafts a narrative sibling
 → action service notifies once with an idempotency key
```

---

## 4. In Studio

### Scope bar (always)

1. Fresh `sandbox*` organization — never a live customer org.
2. Agent **`opx`**.
3. Confirm Design / Operate / Explore show that same scope.

Wrong scope looks like “the service ran but Explore is empty.”

### Design

1. Open **Design → Services** — register or review logical name, role/capabilities, and I/O description.
2. Confirm the service is part of the **opx** agent pack (or inherited correctly).
3. Open **Design → Pipelines** — attach a step that points at the service id.
4. Keep mutation separate: service produces a draft/result; a later write or relationship step persists.
5. Never paste API keys into record fields, pipeline JSON, or service descriptions. Use **credential references** only.

### Operate

1. Start or schedule the pipeline that uses the service.
2. Open the run → step → attempt.
3. Read the failure code and artifacts if something breaks.
4. Retry from Operate after the fix — do not create duplicate schedules.

### Explore

After a green run, confirm the subject (for example **WI-100**) shows the expected sibling content or relationship links — not copied neighbor payloads.

---

## 5. Secrets and safety

| Do | Don't |
|---|---|
| Use `credentialRef` / Studio secret references | Paste tokens into fixtures or records |
| Expect Memory to land exact raw first | Ask a service to “just write Mongo” |
| Treat AI output as untrusted until validated | Auto-install intelligence proposals |
| Keep acceptance on recorded/fixture AI | Require live AI for opx acceptance |
| Expect relationship engine to write links | Hand-create product links |

Hard rules always apply: fresh `sandbox*`, four-field relationships only, no direct Mongo domain writes, intelligence never auto-installs.

---

## 6. Retries and idempotency (builder view)

Pipelines may retry a step. That is normal.

| Kind of service | What “safe retry” means for you |
|---|---|
| Enrich / resolve / AI draft | Retry is fine; Explore should still show **one** accepted write |
| Collect / Memory | Cursor and content-hash prevent duplicate raw |
| Action (notify / ticket) | Same idempotency key → same external receipt — not two tickets |

If Operate shows repeated action attempts with **different** receipts for one approved WI-100 action, escalate — that is a platform defect, not something to “fix” by scheduling again.

---

## 7. Operate checklist

- [ ] Scope bar: fresh `sandbox*` + agent `opx`
- [ ] Service appears in Design for this agent
- [ ] Pipeline step points at the correct service id
- [ ] Binding exists for this environment (missing binding fails in production — that is correct)
- [ ] Failures show in Operate with artifacts
- [ ] Retries are intentional (button / schedule), not silent loops
- [ ] Explore confirms Alex / WI-100 / PB-2 outcomes after success
- [ ] No secrets visible in artifacts or records

### Diagnose quickly

| Symptom | Likely cause |
|---|---|
| Run fails before start | Missing service binding or invalid pipeline |
| Step retry loops | Non-idempotent action or bad error classification |
| Explore empty after “green” | Service returned a draft but write step missing/failed |
| Links missing after resolve | Engine write/verify not run — service only proposed candidates |
| Secrets in artifact | Misconfigured service — stop and escalate |
| AI step flaky in acceptance | Expect recorded adapter; do not require live model |

---

## 8. Short opx tour

1. Install opx metadata for your `sandbox*` org.
2. Confirm Memory can pull from opx-source (**PB-2** raw lands) — collect path.
3. Run the pipeline that invokes an enrich or normalize service for **WI-100**.
4. In Operate, open attempts and any artifacts.
5. In Explore, open **WI-100** and **Alex**; confirm composition and links.
6. If an AI narrative step exists, confirm acceptance path uses recorded responses — no live model required.
7. If intelligence proposed metadata, review and **explicitly** install or reject.

Companion: [documentation/tutorials/04-memory-and-pipeline.md](../../../documentation/tutorials/04-memory-and-pipeline.md).

---

## 9. What not to expect

- A service that “also schedules itself”
- A service that writes Mongo directly “for speed”
- Ad-hoc product link create/delete from a service form
- Auto-install of intelligence proposals
- Live AI as a requirement for opx acceptance
- Five separate “service products” instead of one catalog with roles
- Cyber/vuln stories as the permanent product narrative

---

## Next

- Full implementation detail → [developers twin](../developers/BOOK.md)
- [Building Pipelines — Builders](../../08-pipelines/builders/BOOK.md)
- [Relationships & Memory](../../06-relationships-and-memory/builders/BOOK.md)
- [Platform overview](../../00-platform-overview/builders/BOOK.md)
- [Hard rules](../../HARD-RULES.md)
