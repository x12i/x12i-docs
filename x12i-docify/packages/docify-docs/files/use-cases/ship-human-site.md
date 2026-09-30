# Ship the human web app

> **Use case id:** `ship-human-site`
> **Goal:** Build and serve dist/web with roles, use cases, catalog, and chapter reader.
> **Audiences:** developers, builders
> **Tags:** humans, web

## Reading path

1. **For Humans** (developers) → chapters: `1-best-form-for-humans`, `2-typical-flow`, `3-what-the-bundle-emits`

## From: For Humans — 1. Best form for humans

The **web app** (`@x12i/docify-web`) is the human surface: case-file UI, role chooser, use-case routing, chapter reader, and download buttons.

Humans should not be asked to scrape Markdown repos as their primary path. Deploy the static tree.

---

## From: For Humans — 2. Typical flow

1. **Role** — pick developers / builders (or product-defined roles)
2. **Use cases** — task-first entry; opens the right book + chapter
3. **Catalog** — browse books by family
4. **Reader** — chapter HTML in the shared book theme
5. **Downloads** — MD (and PDF when built) for offline reading

Product home (`/`) and docs hub (`/docs`) are authored as site-pages with YAML front-matter.

---

## From: For Humans — 3. What the bundle emits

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

## Also see

- **For Humans** (`03-for-humans`) — How people use @x12i/docify-web — roles, use cases, catalog, chapter reader, downloads.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
