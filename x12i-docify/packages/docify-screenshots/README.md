# @x12i/docify-screenshots

Shot-list schema, coverage status, placeholder stubs, and optional Playwright capture for ebook libraries.

```bash
npx ebooks-shots status ./memorix-docs
npx ebooks-shots placeholders ./memorix-docs
npx ebooks-shots checklist ./memorix-docs
npx ebooks-shots capture ./memorix-docs --base-url http://127.0.0.1:5101 --dry-run
```

Each book uses `screenshots/SHOT-LIST.md` (and optional `shots.json`). Present PNGs are copied into the content bundle on build.
