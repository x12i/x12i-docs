# Authoring a Library — Builders

**Audience:** Content authors filling a product docs library.  
**Twin:** [Developers version](../developers/BOOK.md)

---

## 1. Recipe (content side)

1. Create `NN-slug/{developers|builders}/BOOK.md` with clear `##` chapter titles.
2. Add a book landing at `NN-slug/site-pages/landing.md`.
3. Register the book in `data/catalog.json` (id, audiences, kicker, title, blurb, color, dir).
4. Add or extend use cases in `data/use-cases.json` with real chapter slugs.
5. Update site pages when the library story changes (home, getting started, catalog lead).

---

## 2. Content layout

You mostly live in:

- book folders (`BOOK.md`, diagrams, screenshots, landings),
- top-level `site-pages/`,
- `data/catalog.json` and `data/use-cases.json`.

Leave package install and `dist/` assembly to developers unless you run `npm run docs` locally to preview.

**READMEs:** library root and `packages/<product>-docs` stay at two lines (Docify pointer only). Do not expand them into Docify how-to — that lives in Docify / authored books.

---

## 3. Data contracts (what you edit)

**Catalog book entry** — title, subtitle, blurb, tags, color, audiences, status.  
**Use case** — id, title, goal, tags, and a `path` of `{ bookId, audience, chapters[] }`.

Tip: after renaming an H2, search use-cases for the old slug before merging.

---

## 4. Build pipeline (preview)

```bash
npm run docs          # build if needed, serve, open browser
npm run docs:rebuild  # force rebuild
```

Confirm landings, chapter sidebar, and use-case deep links before calling content done.

---

## 5. Writing tips

- One job per chapter; keep H2 titles stable once published.
- Cross-link twins (`developers` ↔ `builders`) at the top of each book.
- Prefer use cases that assemble **a few** chapters for a task over entire books.
