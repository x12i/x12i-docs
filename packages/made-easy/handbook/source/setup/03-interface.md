# Interface {#interface}

The dry run needs only the CLI and one small program. The same operations are available from the SDK, the CLI, the HTTP API and MCP tools, and all four return the same diagnostics and the same revision for the same bundle; the dry run uses the package that npm installs, so it exercises exactly the release you were given.

```made-easy
id: interface-main
type: code
props:
  language: sh
  caption: The commands the dry run makes
  code: |
    npm init -y
    npm install --no-audit --no-fund --ignore-scripts @x12i/made-easy@0.2.0
    node example.mjs        # the scaffold check: prints five lines, the same on every run
    npm ls @x12i/made-easy  # the version that is really installed; the lockfile also holds its integrity
```

The scaffold check creates a guide in memory, validates it in draft and in release mode, and builds both guides as pure Markdown, so one run shows that the installed release does its work here without touching any guide of yours. Read the version and the integrity back from `package-lock.json`: the lines the check prints cannot tell you which copy printed them.
