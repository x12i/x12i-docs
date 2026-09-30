# Ops scenario (permanent narrative)

All product ebooks use the same non-cyber **ops** journey.

| Field | Value |
|---|---|
| Acceptance org pattern | Fresh `sandbox*` (never reuse live orgs) |
| Agent ids | `["opx"]` — agent pack, **not** part of the org id |
| Fixture source | `memorix-opx-pack` + localhost `opx-source` |
| Subjects | employees, contractors, work-items, playbooks, activity-events |

## Example subjects

- Employee **Alex** — `recordId` stable across snapshot / workflow / knowx siblings
- Work item **WI-100** — prepare quarterly operations review
- Playbook **PB-2** — may be revised in fixture scenarios

## Scope headers (HTTP)

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

Singular `agentId` headers are rejected. Studio sets the same scope in the scope bar.

## Forbidden

- Using `fieldstone`, `neo`, or any pre-existing customer org as acceptance
- Touching non-ledgered Mongo databases
- Presenting cyber/vuln narratives as the permanent product story
