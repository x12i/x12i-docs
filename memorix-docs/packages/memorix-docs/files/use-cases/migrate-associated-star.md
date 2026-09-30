# Migrate associated* present format to V2

> **Use case id:** `migrate-associated-star`
> **Goal:** Reject associated* payloads and migrate envelopes with memorix-format tooling.
> **Audiences:** developers
> **Tags:** migration, format

## Reading path

1. **Migration & Troubleshooting** (developers) → chapters: `1-present-memorix-record-2`, `2-associated-rejection-what-v2-forbids`, `12-associated-migration-table-detail`, `14-sample-migrate-cli-session`

## From: Migration & Troubleshooting — 1. Present → memorix-record/2

### CLI

```bash
npx memorix-format migrate-to-v2 ./present.json \
 --object-type=work-items \
 --content-type=snapshots \
 --data-category=entity \
 --issuer=opx-source
```

### Library

`migratePresentToV2(present, options) → { ok, v2, extractedRelationships, warnings }`

| Output | Meaning |
|---|---|
| `v2` | Clean V2 envelope — **no** copied associated payloads |
| `extractedRelationships` | Out-of-band candidates — **not** auto-persisted |
| `warnings` | Timestamp defaults, dropped roots, quarantine notes, … |
| `ok` | A V2 envelope was produced (may still need validate + link materialization) |

Always:

```bash
npx memorix-format validate-v2 ./out-v2.json
# or validateMemorixRecordV2(result.v2)
```

### Behavior highlights (Format §§18–19)

- Copied related payload removed (`droppedPayloadKeys` on extracted candidates).
- Resolvable `recordId` links preserved out-of-band (`mapped` / pending metadata).
- Unresolvable associations quarantined or dropped with status — not silently invented as subjects.
- `_extIdentifier` → primary identifier (`kind` + `value`).
- Missing timestamps default with warnings.
- Subject `_graphRuns` / similar dropped (ops ledgers own history).
- Present format remains **migration input**, not target truth.

Optional map when you know definition ids:

```ts
associatedPropertyMap: {
 associatedPeople: "people-assigned-to-work-items",
}
```

---

## From: Migration & Troubleshooting — 2. `associated*` rejection (what V2 forbids)

### Present world (legacy)

Root buckets like `associatedPeople` often held **copied** related records (names, titles, nested `.data`). That caused staleness and unsafe writes.

### V2 / production writer world

| Shape | Format validate | Production writer |
|---|---|---|
| Copied payloads under `associated*` | **Reject** (`V2-ASSOC-COPIED`) | Reject (`WRITE_G4_*`) |
| Lightweight refs only (`relationshipDefinitionId` + `recordId`) | May be format-valid (Option A / migration compat) | **Not** authoritative storage — prefer central links |
| Four-field relationship link in category store | N/A (separate collection) | **Authoritative** navigation |

```json
// BAD — copied payload (rejected)
{
 "associatedPeople": [
 {
 "recordId": "employee-10",
 "title": "Alex",
 "data": { "email": "alex@example.com" }
 }
 ]
}
```

```json
// GOOD — central link (conceptual)
{
 "relationshipId": "…deterministic…",
 "relationshipDefinitionId": "people-assigned-to-work-items",
 "fromRecordId": "wi-100",
 "toRecordId": "employee-10"
}
```

Migration extracts candidates **out-of-band**. You must still run relationship discover/verify/rebuild (or pipeline relationship-write) to persist links. Do not paste candidates back onto the V2 snapshot as fat `associated*`.

---

## From: Migration & Troubleshooting — 12. Associated* migration table (detail)

| Input | V2 record | `extractedRelationships` |
|---|---|---|
| Item with `recordId` (+ copied fields) | `associated*` removed | status `mapped` or `pending-metadata-resolution`; `droppedPayloadKeys` lists copies |
| Item without target `recordId` | removed | `quarantined-missing-recordId` |
| Non-array `associated*` | removed | warning; skipped |

Copied payload is **never** written onto V2. Resolvable links are **never** silently discarded — they leave as out-of-band candidates.

Success vs failure:

- Migration can succeed **with warnings** when a V2 envelope is produced (`ok: true`) even if relationships are pending/quarantined.
- Callers must still `validateMemorixRecordV2(result.v2)`.
- Migration does not throw merely because an association target is missing; it quarantines.

Gate G4 reminder: authoritative physical relationship storage is the centralized org-prefixed per-category `relationships` collection — not Option A roots on snapshots.

---

## From: Migration & Troubleshooting — 14. Sample migrate CLI session

```bash
# 1) migrate
npx memorix-format migrate-to-v2 ./fixtures/present-wi-100.json \
 --object-type=work-items \
 --content-type=snapshots \
 --data-category=entity \
 --issuer=opx-source \
 > ./out/migrate-wi-100.json

# 2) extract v2 document from tool output (shape depends on CLI pretty-print)
# validate the v2 object:
npx memorix-format validate-v2 ./out/wi-100-v2.json

# 3) write via service into fresh org
ORG=sandboxmig01
H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")
curl -s "${H[@]}" -X POST "$SERVICE/api/metadata/install" \
 -H "content-type: application/json" \
 -d '{"packId":"opx","confirm":true}'
curl -s "${H[@]}" -X PUT "$SERVICE/api/data/content" \
 -H "content-type: application/json" \
 -d @./out/wi-100-write-body.json
```

Do not skip validate. Do not write present envelopes to the data plane as if they were V2.

---

## Also see

- **Format for Dummies** (`01-format-for-dummies`) — Mental model of the record envelope — OT/CT, composition, discriminators, and what is not stored on the record.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
