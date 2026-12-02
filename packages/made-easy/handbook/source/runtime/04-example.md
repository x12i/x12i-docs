# Runnable example {#example}

A complete example you can run, with its expected result. It installs the pinned release into an empty directory, scaffolds a guide in memory, shows that the same bundle passes draft validation but is blocked in release mode, and builds both guides as pure Markdown without a browser.

```made-easy
id: example-main
type: example
props:
  title: A scaffold passes draft, is blocked in release, and builds both guides as Markdown
  language: js
  runtime: Node.js 22 or later
  fixture: runtime/fixtures/scaffold-check
  files:
    - example.mjs
  setup:
    - npm init -y
    - npm install --no-audit --no-fund --ignore-scripts @x12i/made-easy@0.2.0
  run:
    - node example.mjs
  expected: |
    recipes: 8
    draft ok: true
    release ok: false
    markdown guides: agent-guide.md, guide.md
    markdown edition complete: true
  executable: true
```
