# Retry a failed pipeline step with evidence

> **Use case id:** `pipeline-retry-evidence`
> **Goal:** Operate failed attempts, retry safely, and keep artifacts for forensics.
> **Audiences:** developers
> **Tags:** pipelines, opx, retry

## Reading path

1. **Building Pipelines** (developers) → chapters: `10-operations`, `11-errors-catalog`, `14-antipatterns-and-troubleshooting`

## From: Building Pipelines — 10. Operations

| Need | Where |
|---|---|
| Start / retry runs | `/api/pipelines` or Studio Operate |
| Run graph / ledger | Pipeline runtime collections (org-scoped operational DB) |
| Step / attempt inspection | Attempt documents with status, error, item outcomes |
| Artifacts | Artifact store + DataRef |
| Schedules | Design schedules + Operate history |
| Memory diagnostics | Memory pull/quarantine ledgers |
| Relationship diagnostics | `/api/relationships` verify/rebuild |
| AI evidence | Request/response artifacts |

### Operator diagnosis

1. Open failed attempt — read structured `error.code`.
2. Compare captured context artifact vs current Explore data.
3. Fix mapping/service/metadata; reinstall if needed.
4. Retry failed step or failed batch items only.
5. After process restart, confirm resume without redoing succeeded steps.
6. Confirm Explore for **WI-100** / **Alex** / **PB-2**.

### Retention

Keep run evidence needed for audit; clean up expired context artifacts per Memory/policy. Do not delete ledgers that explain production incidents until retention allows.

---

## From: Building Pipelines — 11. Errors (catalog)

| Code class | Layer | Retryable? | Safe action |
|---|---|---|---|
| Invalid definition / unknown step / cycle | Validate | No | Fix pack |
| Missing dependency / invalid reference | Validate | No | Fix graph |
| Missing service / port | Startup/run | No | Bind registry / ports |
| Missing prod ledger/artifact store | Startup | No | Configure durable stores |
| Invalid scope / input | Run | No | Fix caller |
| Mapping / validation failure | Step | No | Fix mapping/data |
| Identity conflict | Step | No | Resolve identity |
| Stale revision | Write | No auto | Re-read; new revision |
| Relationship discover/write failure | Step | Often partial | Retry relationship portion |
| Memory / cursor failure | Step | Often yes | Fix source; resume cursor |
| Artifact missing / wrong org | DataRef | No | Restore / fix scope |
| Timeout / cancelled | Attempt | Policy | Retry or accept cancel |
| Retry exhausted | Step | No | Manual intervene |
| Partial batch | Run | Mixed | Retry failed items |
| Invalid AI output | Step | Policy | Repair or fail |
| External action uncertain/failed | Step | Keyed only | Inspect receipt |
| Unsupported atomicity | Validate | No | Disable atomicBatch |
| Schedule error | Scheduler | No | Fix cron/config |

Sanitize all evidence — no secrets, no unrestricted payloads.

---

## From: Building Pipelines — 14. Antipatterns and troubleshooting

### Antipatterns

| Antipattern | Prefer |
|---|---|
| Pipeline for a pure rename | Mapping |
| Service that hides persistence | Capture → service → validate → write |
| Auto-promote raw to snapshot | Explicit map/validate/`write-record` |
| Ad-hoc relationship `PUT` | Discover → relationship-write via engine |
| Secrets in pipeline JSON | `credentialRef` on sources/services |
| AI auto-installs metadata | Proposal artifact + human install |
| Global transaction assumption | Explicit partial success; retry failed portion |
| Live AI for opx acceptance | Recorded adapter / fixtures |
| Re-schedule to “fix” resume | Resume from durable ledger |
| Direct Mongo domain writes | Data plane + relationship engine |

### Troubleshooting decision tree

```text
Fails before any step?
├─ Invalid definition / cycle / unknown step → fix pack
├─ Missing service/port/ledger → bind durable stores
└─ Wrong scope → fresh sandbox* + ops

Map/validate fails?
└─ Fix mapping against raw for PB-2 / WI-100

Write stale?
└─ Re-read or new run; do not force overwrite blindly

Green run, empty Explore?
├─ Missing write-record?
└─ Wrong objectType/contentType?

Links missing?
├─ Discover without write?
└─ Verify/rebuild not run?

Partial batch?
└─ Retry failed items only — do not redo succeeded writes

AI flaky in acceptance?
└─ Recorded adapter; inspect request/response artifacts
```

---

## Also see

- **Workflow & Studio** (`09-workflow-and-studio`) — Design · Operate · Explore — scope bar ≡ headers, workflow siblings, embedding guidance. Builders primary.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
