# Resolve stale conflicts from the UI

> **Use case id:** `studio-stale-conflict-ui`
> **Goal:** Recognize revision conflicts and recover without losing the other writer’s work blindly.
> **Audiences:** builders
> **Tags:** studio, conflicts

## Reading path

1. **Migration & Troubleshooting** (builders) → chapters: `2-stale-conflicts-what-you-should-do`, `4-symptom-where-to-click`
1. **Format for Dummies** (builders) → chapters: `4-revision-why-saves-sometimes-conflict`

## From: Migration & Troubleshooting — 2. Stale conflicts (what you should do)

When Explore/Workflow save fails because someone else (or you in another tab) saved first:

1. Read the conflict message — do not force-overwrite.
2. Refresh the subject.
3. Re-apply **your** intent on the latest revision.
4. Save again.

This is normal optimistic concurrency — not a broken database.

---

## From: Migration & Troubleshooting — 4. Symptom → where to click

| Symptom | Studio area | Likely next step |
|---|---|---|
| Empty types / agents | Design | Explicit metadata install |
| Proposal didn’t change anything | Design | Review → **install** or reject (by design) |
| Pull failed / quarantine | Operate → Memory | Fix source/credentialRef; re-pull |
| Step failed | Operate → Failures / Artifacts | Read artifact; fix mapping/service; retry |
| Save conflict | Explore | Refresh + retry |
| Link missing | Operate → Relationships | Verify/rebuild definition |
| Wrong tenant’s subjects | Scope bar | Fix org / agents |

---

## From: Format for Dummies — 4. Revision (why saves sometimes conflict)

Every content instance has a **revision**. When you save, Studio sends the revision it believes is current. If someone else saved first, you get a **stale conflict** — refresh, re-apply your intent, save again.

That is protection, not a bug. Do not ask for a Mongo force-write.

---

## Also see

- **Workflow & Studio** (`09-workflow-and-studio`) — Design · Operate · Explore — scope bar ≡ headers, workflow siblings, embedding guidance. Builders primary.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
