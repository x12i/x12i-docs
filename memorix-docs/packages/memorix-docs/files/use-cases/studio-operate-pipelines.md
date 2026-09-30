# Operate pipelines in Studio

> **Use case id:** `studio-operate-pipelines`
> **Goal:** Run, retry, and inspect pipeline health from Operate.
> **Audiences:** builders
> **Tags:** studio, pipelines, operate

## Reading path

1. **Workflow & Studio** (builders) → chapters: `3-operate`
1. **Building Pipelines** (builders) → chapters: `4-runs-attempts-and-artifacts`, `6-retry-etiquette`, `9-operate-checklist`

## From: Workflow & Studio — 3. Operate

Watch and recover work in flight:

| Need | Go to |
|---|---|
| Pipeline / schedule activity | Runs / Attempts / Schedules |
| Why something failed | Failures + Artifacts |
| Source landing | **Memory Pulls** (per-source ops page) |
| Pull position | **Source checkpoints** table on that page (`Saved` / `Fingerprints saved` / `Not established` + reset) |
| Link health | Relationship verify / rebuild |
| Intelligence profiling runs | Intelligence runs (still does **not** install) |

Operate is where you prove the path:

```text
opx-source → Memory (exact raw) → Pipeline → subjects + links → Explore
```

**Memory Pulls** is the permanent source-specific operations screen: scope, run history, checkpoints, and pull controls — not a mix of Design metadata and internal API jargon. Opaque cursors show as **Saved**; never treat a standalone checkpoint edit as proof that raw landed.

Do not “fix” a failed step by hand-editing storage. Fix metadata/mapping/service, then retry from Operate.

---

## From: Building Pipelines — 4. Runs, attempts, and artifacts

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

## From: Building Pipelines — 6. Retry etiquette

1. Read the failure code and artifact context in Operate.
2. Fix metadata, mapping, service binding, or source issue.
3. Retry from Operate (failed step or failed batch items).
4. Confirm input revisions in artifacts after success.
5. Open Explore — **WI-100**, **Alex**, **PB-2** — and confirm composition + links.

If the runtime restarted mid-run, resume should **not** redo completed steps. If it does, escalate — that is a platform defect, not something to “fix” by re-scheduling.

### Partial success in plain words

Example: snapshot write for WI-100 succeeded, relationship write failed. Retry the relationship step only. Do not re-pull the whole world unless Memory itself failed.

---

## From: Building Pipelines — 9. Operate checklist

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

## Also see

- **Building Services** (`07-services`) — When to build a service, handlers, pipeline invoke, and core-service / ports-manager / api-live-view.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
