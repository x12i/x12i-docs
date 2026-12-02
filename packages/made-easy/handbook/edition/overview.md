# Made Easy — Process overview

> **Process overview.** The whole process in one place: its setup and runtime, who each book is for, and the go-live between them.

- **Subject:** sdk · Made Easy
- **Scope:** Using the @x12i/made-easy SDK and CLI to turn one job into two guides from one source (a human guide for the people who decide and act, and an AI agent guide for the agent that does the work), prove they are ready, and publish them as web pages, PDFs or pure Markdown. It does not cover writing the guide's subject matter or hosting the Studio and API.
- **Job:** `made-easy-publish-guide`
- **Recipe:** `sdk.handbook@1.3.0`
- **Revision:** `f81f4b42b593`
- **Guide:** `made-easy`

## Contents

1. [The books](#the-books)
2. [The process](#the-process)
3. [Where a person is needed](#where-a-person-is-needed)
4. [Go-live](#go-live)
5. [What each AI agent may do](#what-each-ai-agent-may-do)
6. [Files](#files)

## The books

One process, two parts, four books. Each is for one reader and holds only what that reader needs. Hand a reader their own folder.

### Builder guide

For the builder, who sets the process up and decides what the AI agents may do.

- [Graph (JSON)](builder/graph.json)
- [Guide (Markdown)](builder/guide.md)

### User guide

For the user, who takes part while the process runs and reads what it produces.

- [Graph (JSON)](user/graph.json)
- [Guide (Markdown)](user/guide.md)

### Setup AI agent guide

For the setup AI agent, who does the setup the builder asked for, inside the authority the builder gave.

- [Skill: dry-run-release-build](setup/abilities/dry-run-release-build/SKILL.md)
- [AI agent guide (Markdown)](setup/agent-guide.md)
- [Assignment (brief.json)](setup/brief.json)

### Runtime AI agent guide

For the runtime AI agent, who runs the process inside the authority the builder gave.

- [Skill: build-release-guides](runtime/abilities/build-release-guides/SKILL.md)
- [Skill: install-pinned-npm-release](runtime/abilities/install-pinned-npm-release/SKILL.md)
- [Skill: report-release-build](runtime/abilities/report-release-build/SKILL.md)
- [Skill: validate-guide-bundle](runtime/abilities/validate-guide-bundle/SKILL.md)
- [AI agent guide (Markdown)](runtime/agent-guide.md)
- [Assignment (brief.json)](runtime/brief.json)

## The process

Setup is done once, by the builder, and ends when the builder accepts go-live. Runtime is the process doing its work.

```mermaid
flowchart TB
  subgraph lane_dependency_owner["Dependency Owner (builder)"]
    direction TB
    s1["1. Confirm the approved release"]
    s3["3. Accept what will run"]
  end
  subgraph lane_documentation_owner["Documentation Owner (user)"]
    direction TB
    s8["8. Reads the result"]
  end
  subgraph lane_setup_agent["Setup AI agent (AI agent)"]
    direction TB
    s2["2. Dry run the build<br/>Writes local files; may stop and ask"]
  end
  subgraph lane_runtime_agent["Runtime AI agent (AI agent)"]
    direction TB
    s4["4. Install<br/>Writes local files; may stop and ask"]
    s5["5. Validate<br/>Reads only"]
    s6["6. Build<br/>Writes local files"]
    s7["7. Report back<br/>Reads only"]
  end
  golive(["GO-LIVE: the builder hands over to runtime"])
  s1 ==> s2
  s2 ==> s3
  s3 ==> golive
  golive ==> s4
  s4 --> s5
  s5 --> s6
  s6 --> s7
  s7 ==> s8
  classDef builder fill:#e9ecfa,stroke:#26358f,stroke-width:2px,color:#1b2670
  classDef user fill:#e1f3f5,stroke:#0a6b78,stroke-width:2px,color:#064a53
  classDef golive fill:#f1eaf8,stroke:#6b3fa0,stroke-width:3px,stroke-dasharray:10 6,color:#3b1f63
  class golive golive
  classDef human fill:#e6f0fa,stroke:#0b5cad,stroke-width:2px,color:#083d73
  classDef agent fill:#fdeede,stroke:#b34700,stroke-width:4px,color:#7a3000
  classDef system fill:#eceff2,stroke:#4d5864,stroke-width:2px,stroke-dasharray:5 3,color:#333b44
  class s2,s4,s5,s6,s7 agent
  class s1,s3 builder
  class s8 user
```

It starts from: Approved release.

1. Dependency Owner (builder): Confirm the approved release — State the exact approved Made Easy version and registry integrity from the approval record. Then it passes to Setup AI agent.
2. Setup AI agent (AI agent; writes local files): Dry run the build — Install the exact pinned release into an empty directory, run the scaffold check once and read the version and integrity back from the lockfile. It touches: A new temporary directory; The public npm registry, read only. Setup AI agent stops and asks Dependency Owner when: The installed Made Easy version or integrity differs from the approved pin. If it goes wrong: The pinned release does not install, or a different copy answers in its place (recovered by Dependency Owner). If it goes wrong: The scaffold check prints something other than its five expected lines (recovered by Dependency Owner). Then it passes to Dependency Owner.
3. Dependency Owner (builder): Accept what will run — Read the go-live, the runtime brief and the Runtime AI agent's guide, and accept them, or send them back. If it goes wrong: Something the acceptance covers changed after you gave it (recovered by Dependency Owner). Go-live: Dependency Owner accepts exactly what will run. It starts: A change to a guide's source files in its repository. Its results are at: The checks of the change, as a comment titled "Made Easy release build" that holds the report.
4. Runtime AI agent (AI agent; writes local files): Install — Install the exact pinned release into an empty directory and read its version and integrity back from the lockfile. It touches: A new temporary directory; The public npm registry, read only. Runtime AI agent stops and asks Dependency Owner when: The installed Made Easy version or integrity differs from the approved pin. If it goes wrong: The installed version or integrity differs from the approved pin (recovered by Runtime AI agent).
5. Runtime AI agent (AI agent; reads only): Validate — Check the bundle in release mode and collect every located diagnostic. It touches: The guide bundle. If it goes wrong: Release validation reports errors such as remaining placeholders or stale pins (recovered by Documentation Owner).
6. Runtime AI agent (AI agent; writes local files): Build — Produce the human guide, the AI agent guide, the manifest and the ZIP in release mode. It touches: A new, empty output directory. If it goes wrong: The build ran in draft mode, so the output is private, watermarked and incomplete (recovered by Runtime AI agent).
7. Runtime AI agent (AI agent; reads only): Report back — Return the manifest facts and the diagnostics, with the evidence for each acceptance check. It touches: Nothing. It returns text only.
8. Documentation Owner reads what the AI agent produced.

It ends with: The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP.

Dependency Owner can stop the run at any time: The Dependency Owner cancels the run in the tool that started it.

## Where a person is needed

Every place a person is asked to do something, and why it cannot be the AI agent. The fewer there are, the better.

### Setup

- **Confirm the approved release** (step, Dependency Owner) — Only the Dependency Owner can say which release and integrity were approved.
- **Accept what will run** (step, Dependency Owner) — Only the builder may accept what will run without anyone watching.

### Runtime

No person is needed. It runs on its own.

## Go-live

Go-live is the moment setup hands the process over to runtime. The builder accepts exactly what will run, and nothing runs until they have. If any of it changes afterwards, the acceptance no longer holds until the builder accepts again.

- **State:** Accepted by Dependency Owner on 2026-11-08T09:00:00.000Z.
- **The builder who answers for it:** Dependency Owner
- **A run starts:** A change to a guide's source files in its repository.
- **Results are at:** The checks of the change, as a comment titled "Made Easy release build" that holds the report.
- **Told when it stops or needs someone:** Dependency Owner
- **Shown ready by:** `check-ready` (The installed @x12i/made-easy version and registry integrity read back from the lockfile of the dry run, and what the scaffold check printed.)

## What each AI agent may do

### Setup: Setup AI agent

A release build that has run once on the exact approved Made Easy release, ready to be handed over.

**May read**

- The dependency approval record and the public npm registry.

**May change**

- A temporary directory that is removed afterwards. Never a guide.

**Decides on its own, and reports it**

- Where the temporary directory is created, as long as it is empty and has no global or hoisted copy of the package.
- How to word the outcome and the gaps, within what the evidence shows.

**Never does**

- Install any release other than the approved one, or accept an integrity that differs from the approved one.
- Edit the example's expected output to match what was printed.
- Change what the runtime AI agent may do.

**Limits**

- Use an empty directory; no global or hoisted copy of the package.
- Install scripts stay disabled and the registry is https://registry.npmjs.org/.

**If something is not listed here:** Stop and ask the Dependency Owner before doing anything this brief does not list. It asks Dependency Owner, who can widen what it may do.

**Stopped by:** Dependency Owner, at any time.

### Runtime: Runtime AI agent

A release-mode build of the guides by the approved Made Easy release, with the manifest facts and every diagnostic reported, or a stated reason it is not proven.

**May read**

- The guide bundle and the public npm registry.

**May change**

- A temporary directory and a new output directory. Never the guide source.

**Decides on its own, and reports it**

- Where the temporary and output directories are created, as long as the output directory is new and empty.
- How to word the report and the gaps, within what the manifest and the diagnostics show.

**Never does**

- Edit the guide to make a diagnostic disappear.
- Build a release with any copy of Made Easy other than the approved one.
- Describe a draft build as a release.
- Overwrite or delete an output directory that already exists.

**Limits**

- Build into a new, empty output directory; never overwrite a previous release.
- Use release mode and a public audience for the final build.

**If something is not listed here:** Stop and tell the Dependency Owner before doing anything this brief does not list. It asks Dependency Owner, who can widen what it may do.

**Stopped by:** Dependency Owner, at any time.

No person takes part in this phase.

## Files

- [go-live.json](go-live.json)
- [manifest.json](manifest.json)
