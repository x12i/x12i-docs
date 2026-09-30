# Graphify in the monorepo (optional)

Graphify (`uv tool install graphifyy`) builds a **code/docs topology map** for agents editing this monorepo. It is **not** product knowledge.

## Boundary

| Artifact | Provenance | Ship in `@x12i/*-docs`? |
|---|---|---|
| Docify `GRAPH.json` / `GRAPH_REPORT.md` | Authored (Docify emit) | Yes |
| Docify `SEARCH.json` / packs | Authored | Yes |
| `graphify-out/` | Extracted from source AST (+ optional LLM on docs) | **No** by default |

See Docify concept `code-map-vs-product-knowledge` and guide `suggest-topics-from-code-map`.

## One-time setup (author machines)

```bash
uv tool install graphifyy
# From monorepo root (respects .graphifyignore):
graphify extract x12i-docify --no-viz
# Optional project skill (prefer under x12i-docify only, not monorepo-wide alwaysApply):
cd x12i-docify && graphify cursor install
# Or via Docify:
docify graphify install-skill
docify graphify extract
docify graphify suggest
```

## Package / CI

- Product packages must pass without Graphify installed.
- Contract check: `docify verify package` requires authored `GRAPH.json` in the content bundle.
- Prefer product knowledge packages + `GRAPH.json` for agent product questions; use Graphify only for “how does this repo code connect?”
