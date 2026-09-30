# For Humans — Developers

**Audience:** Engineers shipping `dist/web` for human readers.  
**Twin:** [Builders version](../builders/BOOK.md)

---

## 1. Best form for humans

The **web app** (`@x12i/docify-web`) is the human surface: case-file UI, role chooser, use-case routing, chapter reader, and download buttons.

Humans should not be asked to scrape Markdown repos as their primary path. Deploy the static tree.

---

## 2. Typical flow

1. **Role** — pick developers / builders (or product-defined roles)
2. **Use cases** — task-first entry; opens the right book + chapter
3. **Catalog** — browse books by family
4. **Reader** — chapter HTML in the shared book theme
5. **Downloads** — MD (and PDF when built) for offline reading

Product home (`/`) and docs hub (`/docs`) are authored as site-pages with YAML front-matter.

---

## 3. What the bundle emits

| Path | Role |
|---|---|
| `index.html`, `docs.html`, … | Marketing / docs chrome from site-pages |
| `books/<id>.html` | Book landings |
| `read.html` + chapter HTML | Reader shell |
| `catalog.json`, `use-cases.json`, `site.json` | Client data |
| `downloads/` | MD / PDF / chapter indexes |
| `agent-manifest.json` | Also useful for humans’ tooling links |

Assemble with `buildContentBundle`, then overlay `docify-web/public` runtime assets (`app.js`, `read.html`, `agents.html`).

---

## 4. Product libraries

Each monorepo ships its own library (e.g. Memorix at `memorix-docs/`) with brand strings and books. The platform does not fork a separate UI per product.
