# Building Memorix Pipelines — Builders

**Audience:** Studio operators designing, running, and troubleshooting pipelines. 
**Twin:** [Developers version](../developers/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Prerequisites:** [Services (builders)](../../07-services/builders/BOOK.md) · [Relationships & Memory (builders)](../../06-relationships-and-memory/builders/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense Studio guide. Deterministic opx fixtures only — **no live AI required**.

---

## How to read this guide

1. Learn the **builder mental model** — pipeline vs mapping vs service vs Memory.
2. Use Studio **Design → Operate → Explore** in that order.
3. Practice retries and artifact inspection on a fresh `sandbox*` org (Alex, WI-100, PB-2).
4. Deep implementation detail lives in the [developers twin](../developers/BOOK.md).

---

## The central idea

> **Pipelines orchestrate. Mappings transform fields. Services do specialized or remote work. Memory lands exact source material. Relationships become navigation links. Explore shows the result.**

A **pipeline** is an ordered, retryable set of steps that moves work from sources to stored subjects — with a full run history.

Host products start and wait on runs via **`@x12i/memorix-sdk/client`** (`pipelines.start` / `wait`) or Studio Operate — see the [developers twin](../developers/BOOK.md).

```text
Source → Memory (exact bytes)
 → Pipeline transforms & writes subjects
 → Relationships appear as links
 → Explore shows composition + links
```

```mermaid
flowchart LR
 Mem[Memory raw] --> Pipe[Pipeline]
 Pipe --> Map[Mapping]
 Pipe --> Svc[Service / AI]
 Pipe --> Write[Subject content]
 Write --> Rel[Relationship links]
 Pipe --> Art[Run artifacts]
```

See also [diagrams/pipeline-flow.md](../diagrams/pipeline-flow.md).

Ops subjects: employee **Alex**, work item **WI-100**, playbook **PB-2**.

---

## 1. Pipeline vs the neighbors

| Construct | You use it when… |
|---|---|
| **Mapping** | Pure field transform (no outside calls) |
| **Service** | Custom code, external call, or AI job |
| **Memory** | Land exact provider payload as raw |
| **Relationship definition** | Connect different subjects by rules |
| **Pipeline** | Several steps must run in order, retry, schedule, and leave evidence |

A **workflow** on a work item is ordinary subject content (process state). A pipeline may update it — it is not a second product.

Ingestion, enrichment, relationships, AI jobs, and maintenance are **patterns** on one pipeline product — not separate engines.

---

## 2. Where in Studio

| Need | Go to |
|---|---|
| Define pipeline | Design → Pipelines |
| Attach services / mappings | Design → Services / Mappings, then pipeline steps |
| Schedule | Work Manager → On going (schedule defs + schedule-kind cadence) |
| Watch a run | Work Manager → Journal |
| Inspect failure | Operate → Failures + Artifacts |
| Confirm outcome | Explore → subject composition + relationships |

![Pipeline designer](../screenshots/placeholder-pipeline-designer.png)

![Failed step](../screenshots/13-failed-pipeline-step.png)

![Successful retry](../screenshots/14-successful-retry.png)

![Captured artifact](../screenshots/15-artifact-captured-context.png)

### Scope bar (always)

1. Fresh `sandbox*` organization — never a live customer org.
2. Agent **`opx`**.
3. Confirm Design / Operate / Explore show that same scope.

---

## 3. What you author (without drowning in fields)

In Design you declare:

- Pipeline name and id (stable logical name)
- Trigger: **scheduled** or **on-demand**
- Steps in order (pull → map → validate → write → relate → enrich/analyze/…)
- Which service or mapping each step uses
- That mutating steps are safe to retry (engineering sets idempotency; you verify in Operate)

You do **not** paste secrets into the pipeline. Sources and services use **credential references**.

### Step kinds you will see

| Kind (plain language) | Job |
|---|---|
| Memory pull | Fetch from a source into raw |
| Map / normalize | Deterministic field shaping |
| Validate | Structured checks before write |
| Write record | Persist subject content |
| Relationship discover / write | Propose then materialize links |
| Compose | Gather siblings for one subject |
| Enrich / analyze / decide / narrative | Add derived content (may call a service or AI) |
| Workflow | Update process state on the subject |
| Verify | Check links or postconditions |

### Healthy promotion shape

```text
memory-pull (opx-source)
 → map-normalize / validate
 → write-record (snapshots)
 → relationship discover → write
 → enrich / analyze (optional)
```

Promotion is never automatic merely because raw exists. Raw for **PB-2** can sit until a pipeline explicitly maps and writes a snapshot.

---

## 4. Runs, attempts, and artifacts

| Word | Meaning |
|---|---|
| **Run** | One execution of a pipeline |
| **Step** | One box in the design |
| **Attempt** | One try of a step (retries add attempts) |
| **Artifact** | Stored proof of large input/output or captured context |

Operate shows status: pending, running, succeeded, failed, partial, cancelled.

**Partial** means some items or branches succeeded — retry only what failed. Do not assume the whole world rolled back.

**Captured context** freezes the exact revisions a step saw. If someone edits WI-100 in Explore later, a retry still uses the captured artifact unless you intentionally start a new run.

---

## 5. Builder rules that prevent pain

| Do | Don't |
|---|---|
| Keep steps small and restartable | Hide all business logic only in unreproducible live AI |
| Use credential refs | Paste secrets into fixtures or records |
| Separate “compute” from “write” | Expect a green enrich step to mean data was stored if no write step exists |
| Verify Explore after a green run | Assume links exist without opening relationships |
| Retry from Operate after a fix | Duplicate schedules blindly |
| Prefer mappings for simple transforms | Ask for a service for every rename |
| Treat intelligence proposals as reviewable | Expect auto-install of metadata |

Hard rules: four-field relationships only (no copied neighbor payloads), abstracts are virtual views, intelligence proposals never auto-install, acceptance uses deterministic fixtures (**no live AI required**).

---

## 6. Retry etiquette

1. Read the failure code and artifact context in Operate.
2. Fix metadata, mapping, service binding, or source issue.
3. Retry from Operate (failed step or failed batch items).
4. Confirm input revisions in artifacts after success.
5. Open Explore — **WI-100**, **Alex**, **PB-2** — and confirm composition + links.

If the runtime restarted mid-run, resume should **not** redo completed steps. If it does, escalate — that is a platform defect, not something to “fix” by re-scheduling.

### Partial success in plain words

Example: snapshot write for WI-100 succeeded, relationship write failed. Retry the relationship step only. Do not re-pull the whole world unless Memory itself failed.

---

## 7. AI pipelines (builder expectations)

AI steps are ordinary pipeline steps that call an AI **service**:

1. Pipeline captures exact context.
2. Model returns a draft.
3. Platform stores the raw response as an artifact.
4. Output is validated.
5. A write step persists sibling content if allowed.

You review proposals and installs explicitly. Air-gapped / recorded responses are valid for opx acceptance.

AI may **suggest** relationship rules or metadata. AI may **not** write arbitrary links or install packs by itself.

---

## 8. Short opx tour (success path)

Memory → pipeline → relationships — the acceptance path.

1. **Design** — confirm opx metadata and the knowledge-ingestion pipeline are installed for your `sandbox*` org.
2. **Operate** — run Memory pull from opx-source; confirm **PB-2** raw landed (`credentialRef` only).
3. **Operate** — start the promotion / enrichment pipeline; watch attempts.
4. **Operate** — if a step fails, open the artifact, fix, retry once intentionally.
5. **Explore** — open **WI-100**; see snapshot / workflow / analysis siblings as designed.
6. **Explore** — traverse links to **Alex** and **PB-2**; confirm navigation, not pasted fields.
7. **Design / Operate** — if intelligence proposed metadata, review and **explicitly** install or reject.
8. **Operate** — optional: run scheduled invocation once; confirm a distinct `runId` from on-demand.

Companion tutorial: [documentation/tutorials/04-memory-and-pipeline.md](../../../documentation/tutorials/04-memory-and-pipeline.md).

---

## 9. Operate checklist

- [ ] Scope: fresh `sandbox*` + `opx`
- [ ] Pipeline definition valid in Design
- [ ] Services/mappings referenced by steps exist for this agent
- [ ] Schedule enabled only when intended; overlapping runs understood
- [ ] Failures show attempts + artifacts
- [ ] Retries intentional
- [ ] Explore confirms subjects and links after success
- [ ] No secrets visible in artifacts or records
- [ ] Intelligence proposals reviewed — never assumed installed

### Quick diagnose

| Symptom | Likely cause |
|---|---|
| Fails before any step | Invalid definition, missing binding, or missing durable store in prod |
| Map step fails | Mapping/schema mismatch on raw |
| Write fails “stale” | Subject edited since capture — re-read or new run |
| Green run, empty Explore | Missing write step or wrong object/content type |
| Links missing | Discover without write, or verify/rebuild not run |
| AI step flaky | Expect recorded adapter for acceptance; check validation artifacts |
| Duplicate external ticket | Action step missing/broken idempotency — escalate |

---

## 10. What not to expect

- Automatic snapshot creation merely because raw exists
- A second “workflow product” separate from subject content
- Ad-hoc product link create/delete outside the relationship engine
- Global undo of every successful step after a later failure
- Live AI as a requirement for opx acceptance
- Direct Mongo “fixes” from Studio
- Cyber/vuln stories as the permanent product narrative

---

## Next

- Full step/runtime reference → [developers twin](../developers/BOOK.md)
- [Building Services — Builders](../../07-services/builders/BOOK.md)
- [Relationships & Memory](../../06-relationships-and-memory/builders/BOOK.md)
- [Workflow & Studio](../../09-workflow-and-studio/builders/BOOK.md)
- [Hard rules](../../HARD-RULES.md)
