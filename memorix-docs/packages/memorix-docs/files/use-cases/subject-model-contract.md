# Subject model (canonical)

**Use case id:** `subject-model-contract`  
**Goal:** Point builders and agents at the normative identity / interface / write / publication contract.  
**Audiences:** builders, developers

The production subject-model contract lives in the engineering docs, not as a second ebook:

- [Subject-model contract](../../../../docs/subject-model-contract.md) — identity, platform interfaces, writes, routing, publication
- [Contradiction ledger](../../../../docs/subject-model-ledger.md)
- [Producer handoff](../../../../docs/subject-model-handoff.md)
- [Hard rules 13–16](../../../HARD-RULES.md)

Keep `memorix-record/2`. `recordId` is subject identity; Mongo `_id` is a storage key. Ordinary lists are not snapshot-isolated — use `/api/data/publications` for a committed set.

_Generated pointer for agents and humans. See `agent-manifest.json` for discovery._
