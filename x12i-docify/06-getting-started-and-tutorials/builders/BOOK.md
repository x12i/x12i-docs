# Getting Started & Tutorials — Builders

**Audience:** Content authors starting a docs library — what to write, in what order, and how readers and agents consume it.
**Twin:** [Developers version](../developers/BOOK.md)
**Related:** [Platform Overview](../../00-platform-overview/builders/BOOK.md) · [Authoring](../../02-authoring/builders/BOOK.md) · [For Humans](../../03-for-humans/builders/BOOK.md)

---

## 1. Installation for agents

You write one library; two audiences consume it:

| Audience | Form | Their “install” |
|---|---|---|
| **Humans** | The website (`dist/web`) | None — they browse |
| **AI agents & tooling** | The knowledge package | `npm i -D @…-docs` |

Why the package matters to you as an author:

- Everything you write in `BOOK.md` ships **verbatim** to agents as Markdown — clear chapter titles and stable structure directly improve agent answers.
- Use-case packs are assembled from **your chapter slugs** — renaming an H2 silently changes a slug, so treat headings as contracts.
- The package is a **devDependency only**: documentation for tools, never product runtime. If someone asks to “import the docs in production,” the answer is no.

You do not publish the package yourself — engineering does — but your content is what’s inside.

---

## 2. Getting started

Preview loop while writing:

```bash
cd x12i-docify
npm run docs        # serve the built site locally (port 4174)
```

You mostly live in:

- book folders — `NN-slug/{developers,builders}/BOOK.md`, landings, diagrams, screenshots,
- top-level `site-pages/*.md`,
- `data/catalog.json`, `data/use-cases.json`, `data/sequences.json`.

Leave package wiring and `dist/` assembly to developers unless you like running builds.

---

## 3. Best practice — authoring order

Write in this order — it prevents dead links and rework:

1. **Name the books** in `data/catalog.json` first (even as `coming-soon`).
2. **Write chapters** with clear, stable `##` titles — every H2 becomes an anchor others link to.
3. **Landing per book** — one lead sentence, prerequisites, related books.
4. **Use cases after chapters exist** — each path step needs real chapter slugs.
5. **Journey last** — the ordered path across books only works when the chapters it points at are written.
6. **Site pages** — update home / getting started copy when the story changes.
7. **Preview** — `npm run docs`; the build refuses unknown books and chapter slugs, which protects you.

One idea per chapter. If a chapter needs three headlines, it is three chapters.

---

## 4. Tutorial — run the docs site

1. Ask a developer (or run yourself): `cd x12i-docify && npm run docs`.
2. Walk the reader path: docs home → getting started → journey → a book landing → chapters.
3. Confirm your latest text is there; if not, `npm run docs:rebuild`.
4. Check your chapter titles read well in the sidebar — that list is generated from your H2s.

---

## 5. Tutorial — author a book

1. Draft `NN-slug/builders/BOOK.md` (and coordinate the developers twin so H2 titles match — shared slugs keep journey links working for both).
2. Add the landing (`site-pages/landing.md`) with a one-sentence lead.
3. Register in `data/catalog.json` — kicker, title, blurb, color.
4. Add at least one use case that deep-links into your chapters.
5. Preview and click every link you created.

---

## 6. Tutorial — publish the knowledge package

Your part of the publish story:

1. Confirm chapter titles are final — slugs freeze into agent packs and prompts.
2. Confirm use cases and the journey point at the right chapters.
3. Hand off to engineering (`npm run build:docs` + publish script).
4. After publish, agents installing `npm i -D @…-docs` read exactly what you wrote.

---

## 7. Where to go next

| Need | Book |
|---|---|
| Platform mental model | [Platform Overview](../../00-platform-overview/builders/BOOK.md) |
| Authoring contract in depth | [Authoring a Library](../../02-authoring/builders/BOOK.md) |
| Reader navigation | [For Humans](../../03-for-humans/builders/BOOK.md) |
| Visual rules | [Design System](../../05-design/builders/BOOK.md) |

Or take the interactive path: open **/journey** on the docs site.
