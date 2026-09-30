# Keep workspaces isolated via the scope bar

> **Use case id:** `studio-scope-isolation`
> **Goal:** Never mix orgs/workspaces; treat scope as the product boundary.
> **Audiences:** builders
> **Tags:** studio, scope, isolation

## Reading path

1. **Workflow & Studio** (builders) → chapters: `1-scope-bar-first-always`, `6-operator-ux-rules`
1. **Platform Overview** (builders) → chapters: `6-rules-builders-enforce`, `9-acceptance-workspace`

## From: Workflow & Studio — 1. Scope bar first (always)

![Isolated workspace scope](../screenshots/01-isolated-workspace-scope.png)

Before any meaningful work:

1. Choose a **fresh** `sandbox*` organization (never a live customer org).
2. Set agent to **`opx`** (or the agent set your pack documents).
3. Confirm Design / Operate / Explore reflect that scope.
4. If screens look empty or “wrong types,” fix scope and metadata install before filing a bug.

Forbidden for acceptance drills: legacy/live customer org names. Always `sandbox*` + `opx`.

---

## From: Workflow & Studio — 6. Operator UX rules

| Do | Don’t |
|---|---|
| Prefer tables, forms, status, confirmations | Make raw JSON the primary review surface |
| Open technical JSON only when needed | Ask engineers to “just patch Mongo” |
| Keep Design / Operate / Explore jobs separate | Mix install, run, and subject edit without labels |
| Use fresh `sandbox*` for drills | Practice on live customer orgs |
| Explicit metadata install | Expect intelligence to “just apply” |
| Capture org, agents, subject, revision, run id on failure | Escalate with only “it broke” |

Studio talks **only** to Memorix Service. If someone claims Studio “writes Mongo,” they are wrong about the architecture.

---

## From: Platform Overview — 6. Rules builders enforce

- Fresh `sandbox*` + agent `opx` for acceptance and drills.
- No live customer orgs as playgrounds.
- Relationships never copy the other record’s payload into this one.
- Abstracts are views — you always write to a **concrete** type.
- Intelligence proposes; humans install.
- Deterministic fixtures for acceptance — do not require live AI to prove the platform.
- When something fails, capture: org, agents, subject id, content type, revision, run/attempt id — then escalate with that packet.

Hard rules (full): [HARD-RULES.md](../../HARD-RULES.md).

---

## From: Platform Overview — 9. Acceptance workspace

Always use a fresh `sandbox*` organization with agent `opx`. Never use live customer orgs for drills. See [_shared/opx-scenario.md](../../_shared/opx-scenario.md).

## Also see

- **Agent Packs & OpX** (`11-agent-packs-and-opx`) — Pack layout, harness, sandbox* acceptance, custom kinds, golden V2 validation.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
