# AI pipeline steps fail closed

> **Use case id:** `ai-pipeline-fail-closed`
> **Goal:** Add AI steps without silent invention; keep validation and retries honest.
> **Audiences:** developers
> **Tags:** pipelines, ai

## Reading path

1. **Building Pipelines** (developers) → chapters: `8-ai-pipelines`, `11-errors-catalog`
1. **Building Services** (developers) → chapters: `9-secrets-validation-reliability`

## From: Building Pipelines — 8. AI pipelines

AI is **optional service execution**, not core pipeline intelligence.

1. Capture exact record revisions, composition, relationship-expanded context, prompt/template fingerprint, model/service binding evidence.
2. Invoke AI service step.
3. Store raw response artifact/hash.
4. Parse and validate structured output.
5. Persist only through canonical ports.
6. Several model attempts may differ; **one** accepted mutation applies.
7. Recorded-response testing for acceptance; air-gapped execution supported.
8. Failure/skip/fallback is explicit policy — never silent fake success.
9. Metadata proposal pipelines never install metadata directly.

Deterministic fixtures only for platform acceptance — **no live AI required**.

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

## From: Building Services — 9. Secrets, validation, reliability

### Credential references

Service metadata and Memory configs carry `credentialRef` only. Runtime resolves credentials outside Catalox and never places them in metadata, records, run evidence, artifacts, errors, logs, or client responses.

```http
POST /api/memory/pull
x-memorix-org-id: sandbox7a3c
x-memorix-agent-ids: opx
Content-Type: application/json

{
 "sourceId": "opx-source",
 "credentialRef": "secret://opx-source"
}
```

### Validation

Schema validation, maximum sizes, path safety, content types, artifact type/hash, scope validation, unknown fields, structured error codes.

### Timeouts and cancellation

Deadline propagation, cancellation signal, cleanup, remote cancellation limits, cancelled attempt status, and honest uncertainty when an external side effect may already have occurred.

### Idempotency declaration

For every service declare: supported?, key shape, duplicate behavior, result reuse, side-effect receipt handling.

Recommended key material: `(orgId, pipelineId, stepId, subjectRecordId, inputRevision)` or an explicit business key for external actions.

### Error catalog (codes to handle)

| Code class | Retryable? | Operator action |
|---|---|---|
| Configuration / missing binding | No | Fix pack / registry; redeploy |
| Invalid input / validation | No | Fix caller or mapping |
| Dependency unavailable | Yes | Wait / retry; check health |
| Timeout | Often yes | Inspect attempt; raise timeout or fix hang |
| Retryable external failure | Yes | Automatic / manual retry |
| Terminal external failure | No | Fix external system or disable step |
| Partial batch | Mixed | Retry failed items only |
| Invalid output | No | Fix service contract / parser |
| Artifact error | Depends | Restore artifact store / wrong-org check |
| Stale write after service | No auto | Re-read; new revision; retry write |
| Ambiguous identity / insufficient evidence | No | Human resolution / richer input |
| AI parse / validation failure | Policy | Repair policy or fail terminal |

Sanitize all errors — no secrets, no unrestricted payloads.

---

## Also see

- **Structural Intelligence** (`10-intelligence`) — Profile data, proposals with evidence, human install boundary.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
