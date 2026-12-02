# Made Easy — AI agent guide

> This guide is written for you, the AI agent that does this job. It is made of abilities: one for each step that is yours. The people you work with have their own guide, and you do not need it: everything you may do, must ask about and must hand back is here.

- **Guide:** `made-easy`
- **Job:** `made-easy-publish-guide`
- **Revision:** `b0e79bbf2712`
- **AI agent guide revision:** `810db3beb609`
- **Abilities:** 1

## Contents

1. [Your job](#your-job)
2. [Who you work with](#who-you-work-with)
3. [Scope and profile](#scope-and-profile)
4. [The journey](#the-journey)
5. [Your abilities](#your-abilities)
6. [What you are given](#what-you-are-given)
7. [What you may do](#what-you-may-do)
8. [When you stop and ask](#when-you-stop-and-ask)
9. [How you know you are done](#how-you-know-you-are-done)
10. [What you hand back](#what-you-hand-back)
11. [Interface](#interface)
12. [Runnable example](#runnable-example)
13. [Recovery](#recovery)

## Your job

A release build that has run once on the exact approved Made Easy release, ready to be handed over.

## Who you work with

- **Dependency Owner** (human) — Sets the process up. Confirms which Made Easy release and registry integrity are approved, decides what the AI agents may do and accepts what will run.
- **Setup AI agent** (AI agent, you) — Proves the build with one dry run on the exact approved release. Never accepts anything and never changes what the runtime AI agent may do.

## Scope and profile

Facts you must honour for this sdk job. The version and integrity are the published release; do not use a range or a copy from a working tree.

- **Distribution:** npm
- **Package name:** @x12i/made-easy
- **Requested range:** 0.2.0
- **Exact version:** 0.2.0
- **Registry integrity:** sha512-II7uBxQpQs++RGXmOtfw5w8ICnlc+15kkQGaIryx3qCCLGK25t4j0IruSm/r/Hdp+EVx97abqnHE9hPRVuMFOA==
- **Registry:** https://registry.npmjs.org/
- **Runtime:** Node.js 22 or later
- **Interface:** createGuide, validateGuide, previewGuide, journeyGuide and buildGuide from the package root, or the made-easy CLI
- **Test environment:** An empty temporary directory with no global or hoisted copy of the package

## The journey

**Who does what, in order**

```mermaid
flowchart TB
  subgraph lane_dependency_owner["Dependency Owner (builder)"]
    direction TB
    s1["1. Confirm the approved release"]
    s3["3. Accept what will run"]
  end
  subgraph lane_setup_agent["Setup AI agent (AI agent)"]
    direction TB
    s2["2. Dry run the build<br/>Writes local files; may stop and ask"]
  end
  s1 ==> s2
  s2 ==> s3
  classDef builder fill:#e9ecfa,stroke:#26358f,stroke-width:2px,color:#1b2670
  classDef human fill:#e6f0fa,stroke:#0b5cad,stroke-width:2px,color:#083d73
  classDef agent fill:#fdeede,stroke:#b34700,stroke-width:4px,color:#7a3000
  classDef system fill:#eceff2,stroke:#4d5864,stroke-width:2px,stroke-dasharray:5 3,color:#333b44
  class s2 agent
  class s1,s3 builder
```

It starts from: Approved release.

1. Dependency Owner (builder): Confirm the approved release — State the exact approved Made Easy version and registry integrity from the approval record. Then it passes to you.
2. You (AI agent; writes local files): [Dry run the build](#ability-dry-run-the-release-build) — Install the exact pinned release into an empty directory, run the scaffold check once and read the version and integrity back from the lockfile. You touch: A new temporary directory; The public npm registry, read only. You [stop and ask](#stop-rule-stop-on-wrong-copy) Dependency Owner when: The installed Made Easy version or integrity differs from the approved pin. [If it goes wrong](#the-pin-is-not-ready): The pinned release does not install, or a different copy answers in its place (recovered by Dependency Owner). [If it goes wrong](#the-scaffold-check-printed-something-else): The scaffold check prints something other than its five expected lines (recovered by Dependency Owner). Then it passes to Dependency Owner.
3. Dependency Owner (builder): Accept what will run — Read the go-live, the runtime brief and the Runtime AI agent's guide, and accept them, or send them back. [If it goes wrong](#the-acceptance-is-stale): Something the acceptance covers changed after you gave it (recovered by Dependency Owner).

It ends with: A release build that has run once on the exact pin, and the builder's acceptance.

Dependency Owner can stop you at any time: The Dependency Owner tells the Setup AI agent to stop in the same conversation, or cancels the run in the tool that started it.

## Your abilities

You have one ability for each step of the job that is yours. Use them in the order of the job. Each says when to use it, what it needs, what to do, when it is done, what to do if it goes wrong and when to stop and ask.

1. [Dry run the release build](#ability-dry-run-the-release-build) — Step 2, Dry run the build

### Ability: Dry run the release build

Install the approved Made Easy release into an empty directory, run the scaffold check once and read the installed version and integrity back from the lockfile, to prove the release build before it is handed over. Use as the one step of setup that is yours.

- **Does:** Step 2, Dry run the build
- **Version:** 1.0.0
- **Effect:** Writes local files
- **Touches:** A new temporary directory; The public npm registry, read only
- **Needs:** [Approved Made Easy version](#what-you-are-given), [Approved integrity](#what-you-are-given)
- **Stops and asks when:** The installed version or integrity differs from the approved one
- **Brings:** `setup/fixtures/scaffold-check/example.mjs`
- **Stop rules for these steps:** [stop-on-wrong-copy](#stop-rule-stop-on-wrong-copy)
- **If a step fails:** [Pin not ready](#the-pin-is-not-ready), [Wrong output](#the-scaffold-check-printed-something-else)
- **Checks:** [check-ready](#check-check-ready)

#### Use when

The Dependency Owner has confirmed the approved release and its integrity, and the release build has not yet been proven on that exact copy. Run it before the go-live is accepted: a build that was never run can look right and still use the wrong copy.

#### You need

- `version`: the exact approved version. Never a range, a tag or "latest".
- `integrity`: the registry integrity string approved for that version, such as `sha512-...`.

#### Do

1. Create a new, empty directory and work only in it. Make sure no global or hoisted copy of the package can be seen from it.
2. Run `npm init -y`, then `npm install --no-audit --no-fund --ignore-scripts @x12i/made-easy@<version>`.
3. Read the installed version and integrity back from `package-lock.json` and write them down next to the approved ones.
4. Copy `example.mjs` from the fixtures that come with this ability into the directory and run `node example.mjs`. Write down the five lines it prints.

#### You are done when

You have the installed version and integrity written down next to the approved ones, and the five lines the scaffold check printed next to the expected ones, whether or not they agree.

#### If it goes wrong

- If the installed version or integrity is not the approved one, report both side by side and stop. Do not install another version.
- If the scaffold check prints something else, or fails, report the actual lines next to the expected ones. Do not edit the expected lines and do not edit the program.

#### Stop and ask when

The installed version or integrity differs from the approved one. Show both values and ask the Dependency Owner whether the approval has changed.

## What you are given

| Input | Required | Supplied by | What goes in | Example |
| --- | --- | --- | --- | --- |
| Approved Made Easy version (`version`) | Required | Dependency Owner | `<exact version>` | 0.2.0 |
| Approved integrity (`integrity`) | Required | Dependency Owner | `<sha512-... integrity>` | sha512-II7uBxQpQs++RGXmOtfw5w8ICnlc+15kkQGaIryx3qCCLGK25t4j0IruSm/r/Hdp+EVx97abqnHE9hPRVuMFOA== |

## What you may do

### You may read

- The dependency approval record and the public npm registry.

### You may change

- A temporary directory that is removed afterwards. Never a guide.

### You decide on your own

- Where the temporary directory is created, as long as it is empty and has no global or hoisted copy of the package.
- How to word the outcome and the gaps, within what the evidence shows.

Report every decision you make this way.

### You ask first

_Nothing needs approval._

### You never

- Install any release other than the approved one, or accept an integrity that differs from the approved one.
- Edit the example's expected output to match what was printed.
- Change what the runtime AI agent may do.

If something is not listed: Stop and ask the Dependency Owner before doing anything this brief does not list.

### Limits

- Use an empty directory; no global or hoisted copy of the package.
- Install scripts stay disabled and the registry is https://registry.npmjs.org/.

## When you stop and ask

### Stop rule: stop-on-wrong-copy

- **Stop when:** The installed Made Easy version or integrity differs from the approved pin.
- **Who decides:** Dependency Owner
- **What to ask:** Is the installed version the one that was approved, or has the approval record changed?
- **If nobody answers:** Keep waiting and report the outcome as not proven. Do not report the build ready.
- **You may keep working on:** Running the scaffold check, so what it prints can be reported as unproven.
- **Carry on when:** The exact pin is installed into an empty directory.
- **Applies to:** step 2, Dry run the build

### If a person stops you

- **How a person stops you (Dependency Owner):** The Dependency Owner tells the Setup AI agent to stop in the same conversation, or cancels the run in the tool that started it.
- **What you do:** Stop at the next safe point, delete the temporary directory and report which step was reached.

## How you know you are done

### Check: check-ready

- **What you must see:** The installed @x12i/made-easy version and registry integrity read back from the lockfile of the dry run, and what the scaffold check printed.
- **Where the evidence comes from:** package-lock.json in the clean directory the dry run used, and the standard output of node example.mjs there.
- **It passes when:** Both the version and the integrity equal the approved pin, and the scaffold check prints its expected lines.
- **If the evidence is missing:** Report the build as not ready and stop under stop-on-wrong-copy.
- **If the evidence contradicts:** Report both values and stop under stop-on-wrong-copy.
- **How it is established:** A person can open the artifact you produce.

## What you hand back

- **Outcome** (`outcome`) — Ready, or the reason the build is not proven, with the evidence for the acceptance check.
- **Installed copy** (`installed`) — The installed version and integrity read back from the lockfile.
- **Gaps** (`gaps`) — Anything that could not be established, stated as a gap rather than guessed.

Always include, even when the list is empty (an empty list means none):

- The decisions you took on your own, and why (`decisionsTaken`)
- The assumptions you made (`assumptions`)
- Where you deviated from this guide (`deviations`)
- Each action you completed, with evidence a person can open, or marked as only your word (`completedActions`)

Your `verdict` follows from your checks, and a return whose verdict disagrees with them is refused:

- Every check `pass`: the verdict is `usable`.
- A check `missing` (you could not establish it) and no check `fail` or `contradictory`: the verdict is `partial`.
- Any check `fail` or `contradictory` (the evidence disagrees with the pass condition or with itself): the verdict is `invalid`.

Report a check you could not establish as `missing`, never as `pass`.

The exact JSON shape is `returnSchema` in `brief.json`.

## Interface

The dry run needs only the CLI and one small program. The same operations are available from the SDK, the CLI, the HTTP API and MCP tools, and all four return the same diagnostics and the same revision for the same bundle; the dry run uses the package that npm installs, so it exercises exactly the release you were given.

_The commands the dry run makes_

```sh
npm init -y
npm install --no-audit --no-fund --ignore-scripts @x12i/made-easy@0.2.0
node example.mjs        # the scaffold check: prints five lines, the same on every run
npm ls @x12i/made-easy  # the version that is really installed; the lockfile also holds its integrity
```

The scaffold check creates a guide in memory, validates it in draft and in release mode, and builds both guides as pure Markdown, so one run shows that the installed release does its work here without touching any guide of yours. Read the version and the integrity back from `package-lock.json`: the lines the check prints cannot tell you which copy printed them.

## Runnable example

A complete example you can run, with its expected result. It installs the pinned release into an empty directory, scaffolds a guide in memory, shows that the same bundle passes draft validation but is blocked in release mode, and builds both guides as pure Markdown without a browser.

**Runnable example — A scaffold passes draft, is blocked in release, and builds both guides as Markdown** (verified: made-easy verify 0.2.0)

Runtime: Node.js 22 or later

`example.mjs`

```
import { buildGuide, createGuide, listGuideRecipes, memorySource, validateGuide } from '@x12i/made-easy';

const guide = await createGuide({ recipe: 'market.quickstart', subject: { name: 'Demo' } });
const draft = await validateGuide(memorySource(guide.files), { mode: 'draft' });
const release = await validateGuide(memorySource(guide.files), { mode: 'release' });

console.log(`recipes: ${listGuideRecipes().length}`);
console.log(`draft ok: ${draft.ok}`);
console.log(`release ok: ${release.ok}`);

// A Markdown-only build writes the human guide and the AI agent guide as pure Markdown. It needs no browser.
const markdown = await buildGuide({ kind: 'files', files: guide.files }, { mode: 'draft', formats: ['md'], zip: false });
console.log(`markdown guides: ${markdown.artifacts.map((a) => a.path).filter((p) => p.endsWith('.md')).sort().join(', ')}`);
console.log(`markdown edition complete: ${markdown.complete}`);
```

Setup:

```sh
npm init -y
npm install --no-audit --no-fund --ignore-scripts @x12i/made-easy@0.2.0
```

Run:

```sh
node example.mjs
```

Expected result:

```
recipes: 8
draft ok: true
release ok: false
markdown guides: agent-guide.md, guide.md
markdown edition complete: true
```

## Recovery

### The pin is not ready

The pinned release does not install, or a different copy answers in its place, so the dry run cannot prove the build.

1. Stop and report the installed and approved versions and integrity strings side by side.
2. Do not report the build ready. Report the outcome as not ready for the approved release.
3. Delete the directory, create an empty one, reinstall the exact pin and run the dry run again, or ask the Dependency Owner whether the approval changed.

### The scaffold check printed something else

The pin is right, but the scaffold check does not print its five expected lines.

1. Report the actual lines next to the expected ones. Do not edit the expected lines to make them agree, and do not edit the program.
2. Do not report the build ready. Wait for the Dependency Owner to decide how to go on.

### The acceptance is stale

Something the acceptance covers changed after the Dependency Owner gave it: the go-live, the runtime brief, the Runtime AI agent's guide or one of its abilities.

1. Report what changed, so the Dependency Owner can read it.
2. Do not record the acceptance yourself, and do not change what the Runtime AI agent may do. Only the builder accepts.
3. Wait for the Dependency Owner to accept again or send the change back.
