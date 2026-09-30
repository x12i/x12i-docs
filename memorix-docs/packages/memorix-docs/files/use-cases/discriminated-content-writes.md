# Write analysis / decision / narrative content

> **Use case id:** `discriminated-content-writes`
> **Goal:** Use discriminators correctly for sibling content types.
> **Audiences:** developers
> **Tags:** discriminators, writes, http

## Reading path

1. **Runtime Data Client** (developers) → chapters: `11-discriminated-content-writes`
1. **Format for Dummies** (developers) → chapters: `10-discriminated-content-instances`
1. **Data Access Patterns** (developers) → chapters: `15-workflow-analysis-and-decision-content`

## From: Runtime Data Client — 11. Discriminated content writes

Multi-instance content is addressed by:

```ts
{
 recordId: string;
 contentType: string;
 discriminatorPath: string; // from content profile metadata
 discriminatorValue: string; // e.g. "capacity"
}
```

### Rules

1. Discriminator metadata comes from the **content profile**.
2. Default (if any) is applied **before** addressing and is **persisted**.
3. Missing required discriminator fails **before** reservation.
4. Explicit default and omitted-with-default identify the **same** instance.
5. Discriminator **cannot** be changed with patch/replace — remove then add.
6. Each discriminator instance has an **independent** revision.
7. Internal storage key is **not** a client identifier.

### OpX examples

| Case | Behavior |
|---|---|
| Two analyses on `wi-100` (`capacity`, `delivery-risk`) | Two instances, two revisions |
| Different decision types | Separate instances under `decisions` |
| Duplicate discriminator add | Conflict / duplicate — read existing |
| Missing required discriminator | Fail before write |
| Patch that changes discriminator | Immutable failure |

```bash
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/data/content?objectType=work-items&contentType=analysis&id=wi-100&discriminator=capacity"
```

```ts
await writeContent({
 op: "add",
 objectType: "work-items",
 contentType: "analysis",
 recordId: "wi-100",
 discriminatorValue: "capacity",
 precondition: { kind: "absent" },
 record: {
 format: "memorix-record/2",
 recordId: "wi-100",
 objectType: "work-items",
 contentType: "analysis",
 dataCategory: "entity",
 data: { kind: "capacity", score: 0.72 },
 },
});
```

---

## From: Format for Dummies — 10. Discriminated content instances

### Why some content types have more than one instance

Analysis, decisions, and discovery can exist many times per subject (capacity vs delivery-risk; priority vs schedule; …).

### Built-in discriminator paths (defaults)

| Content type | Path | Default |
|---|---|---|
| `analysis` | `data.analysisType` | `"default"` |
| `decisions` | `data.decisionType` | `"default"` |
| `discovery` | `data.discoveryType` | `"default"` |

Metadata defines path / requiredness / default / allowed values. Defaults are applied and **persisted** before addressing so the record stays self-describing.

### Addressing

Same `recordId` + `contentType` + discriminator value → one instance.

- Discriminator values are **immutable** for an existing instance.
- Changing the discriminator requires **remove + add**.
- Each instance has its own revision.
- Mongo’s deterministic storage key is internal; `recordId` remains the subject.

### Two analyses on one work item

```json
{
 "recordId": "wi-100",
 "contentType": "analysis",
 "data": { "analysisType": "delivery-risk", "risk": "low" }
}
```

```json
{
 "recordId": "wi-100",
 "contentType": "analysis",
 "data": { "analysisType": "capacity", "load": "nominal" }
}
```

Validation: missing required discriminator → `V2-DISCRIMINATOR`. Missing with default → warning `V2-DISCRIMINATOR-DEFAULT` (writers apply default).

---

## From: Data Access Patterns — 15. Workflow, analysis, and decision content

### Workflow

Workflow is ordinary sibling content about the subject — not a separate persistence product.

**Best:** exact workflow read; patch/replace with revision; explicit composition for subject context; pipeline/workflow operation for repeated transitions. 
**Ad-hoc:** one revision-safe workflow correction. 
**Forbidden:** workflow-specific direct collection writes; flattening workflow into snapshot; a second “workflow service” with different semantics.

### Analysis, decision, discovery

- Discriminator required/default rules come from metadata profiles
- Multiple instances per subject are normal
- Exact addressing + independent revisions
- List by discriminator when discovering instances
- No in-place discriminator change (remove + recreate when the product allows)
- Outputs from AI/services are still ordinary V2 content once written

**Best:** pipeline produces a validated typed instance; clients read exact type or list instances. 
**Ad-hoc:** revision-safe correction of one existing instance if product rules allow.

---

## Also see

- **Workflow & Studio** (`09-workflow-and-studio`) — Design · Operate · Explore — scope bar ≡ headers, workflow siblings, embedding guidance. Builders primary.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
