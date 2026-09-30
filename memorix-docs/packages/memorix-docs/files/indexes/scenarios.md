# scenarios

- `scope-mismatch` — Scope does not match the intended workspace — Detected organization/agent scope differs from the task.
- `stale-revision-conflict` — A write returns a stale-revision conflict — PATCH/PUT rejected because expected revision was stale.
- `unresolved-relationship` — A relationship target is unresolved — Traversal returns an unresolved target marker.
- `pack-valid-not-installed` — A metadata pack is valid but not installed — Validation succeeded; runtime still on previous effective metadata.
- `save-version-not-install` — A pack version was saved but not installed — Save version succeeded; effective metadata is still the previous install.
- `magit-unavailable` — Pack versioning returns MAGIT_UNAVAILABLE — POST|GET /api/metadata/versions returns 503; install still works without Magit lineage.
- `choose-subject-view` — A caller needs a subject view — Choose raw, composition, or abstract based on fidelity needs.
- `traversal-direction` — Relationship traversal direction and expansion — Choose forward/inverse and expanded/unexpanded handling.
