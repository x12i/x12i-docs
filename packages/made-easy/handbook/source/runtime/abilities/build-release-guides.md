---
name: build-release-guides
description: Build the human guide, the AI agent guide, the manifest and the ZIP in release mode for a public audience, into a new directory, then read the manifest. Use after the bundle validated without errors.
metadata:
  version: 1.0.0
  effect: local-write
  touches:
    - A new, empty output directory
  needs: [bundle]
  stops:
    - A new output directory cannot be created
---

# Build the release guides

## Use when

Release validation of the bundle reported no errors, and the job needs the guides built as a release.

## You need

- `bundle`: the same guide folder or ZIP you validated.

## Do

1. Choose a new, empty output directory. If the directory you would use already exists, choose another one, and if you cannot create a new one, stop (see below).
2. Run `npx made-easy build <bundle> --mode release --audience public --out <output directory>`. The build writes the human guide as `guide.md` and your own guide as `agent-guide.md`, next to the web pages and PDFs, with `brief.json` and `manifest.json`.
3. Read `manifest.json` in the output directory and write down its `mode`, `visibility` and `complete` fields, for example with `node -p "const m=require('./<output directory>/manifest.json');[m.mode,m.visibility,m.complete].join(' ')"`.

## You are done when

The output directory holds a manifest and you have written down its mode, visibility and completeness. The manifest is the only proof that the build is a release; the list of files is not.

## If it goes wrong

- If the build fails, report the diagnostics exactly as printed and stop. Do not build in draft mode instead and do not call a draft a release.
- If the manifest does not say release, public and complete, report what it says. Build again with release mode and a public audience into another new directory, and read that manifest.

## Stop and ask when

You cannot create a new, empty output directory. Never overwrite or delete one that exists: report which directory exists and what is in it, and stop. The Dependency Owner is told when a run stops.
