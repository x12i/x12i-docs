# Made Easy — User guide

> **User guide.** For the user, who takes part while the process runs and reads what it produces. Runtime AI agent works from its own guide, written for it: `../runtime/agent-guide.md` (revision `3a82bc6828f2`).

- **Subject:** sdk · Made Easy
- **Scope:** Using the @x12i/made-easy SDK and CLI to turn one job into two guides from one source (a human guide for the people who decide and act, and an AI agent guide for the agent that does the work), prove they are ready, and publish them as web pages, PDFs or pure Markdown. It does not cover writing the guide's subject matter or hosting the Studio and API.
- **Job:** `made-easy-publish-guide`
- **Recipe:** `sdk.handbook@1.3.0`
- **Revision:** `a8559ee58ab4`
- **Guide:** `made-easy`

## Contents

1. [Start here](#start-here)
2. [Starting a run and finding results](#starting-a-run-and-finding-results)
3. [What the runtime AI agent may do](#what-the-runtime-ai-agent-may-do)
4. [Where a person is needed](#where-a-person-is-needed)
5. [The decision](#the-decision)
6. [How a run works](#how-a-run-works)
7. [Who does what](#who-does-what)
8. [Your AI agent](#your-ai-agent)
9. [Reviewing the evidence](#reviewing-the-evidence)
10. [The next decision](#the-next-decision)
11. [All the stories](#all-the-stories)
12. [Evidence and sources](#evidence-and-sources)

## Start here

**What this guide is for.** Using the @x12i/made-easy SDK and CLI to turn one job into two guides from one source (a human guide for the people who decide and act, and an AI agent guide for the agent that does the work), prove they are ready, and publish them as web pages, PDFs or pure Markdown. It does not cover writing the guide's subject matter or hosting the Studio and API.

**When it is done.** A release-mode build of the guides by the approved Made Easy release, with the manifest facts and every diagnostic reported, or a stated reason it is not proven.

Every name, shape and step in this guide leads to a short story. Start with the question you have; each answer links further in.

### Who is who

- **[Dependency Owner](#person-dependency-owner)**: Sets the process up. Confirms which Made Easy release and registry integrity are approved, decides what the AI agents may do and accepts what will run.
  - Decides when it stops: [Stop on wrong copy](#pause-stop-on-wrong-copy)
  - Decides: [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release), [Escalate to the Dependency Owner](#option-escalate-to-the-dependency-owner)
  - Supplies: [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
- **[Documentation Owner](#person-documentation-owner)**: Reads the outcome of each release build, judges whether the guide says the right thing and decides what to do with it. Nobody asks them to do anything while a build runs.
  - Decides: [Publish the release build](#option-publish-the-release-build), [Hold and fix the reported problems](#option-hold-and-fix-the-reported-problems), [Publish the release build](#option-publish-the-release-build), [Rebuild in release mode](#option-rebuild-in-release-mode)
  - Recovers: [Blocking diagnostics](#failure-blocking-diagnostics)
  - Reviews: [The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP](#output-the-human-guide-and-the-ai-agent-guide-html-pdf-or-markdown-the-manifest-and-the-zip)
  - Supplies: [Guide bundle](#input-guide-bundle)
- **[Runtime AI agent](#ai-agent-runtime-ai-agent)**: Installs the approved release into a clean directory, validates and builds the guides in release mode, and reports the manifest facts and every diagnostic. Never edits the guide and never decides whether it is published.
  - Does: [Step 1: Install](#step-1-install), [Step 2: Validate](#step-2-validate), [Step 3: Build](#step-3-build), [Step 4: Report back](#step-4-report-back)
  - Recovers: [Wrong copy](#failure-wrong-copy), [Draft mistaken for release](#failure-draft-mistaken-for-release)

### The questions this guide answers

1. **What is the job, and what does done look like?** [The map](#how-a-run-works), [The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP](#output-the-human-guide-and-the-ai-agent-guide-html-pdf-or-markdown-the-manifest-and-the-zip)
2. **Who does what?** [Dependency Owner](#person-dependency-owner), [Documentation Owner](#person-documentation-owner), [Runtime AI agent](#ai-agent-runtime-ai-agent)
3. **What will the AI agent do on its own, and when does it stop and ask?** [Stop on wrong copy](#pause-stop-on-wrong-copy)
4. **What do I have to hand over?** [Guide bundle](#input-guide-bundle), [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
5. **What can go wrong, and what then?** [Wrong copy](#failure-wrong-copy), [Blocking diagnostics](#failure-blocking-diagnostics), [Draft mistaken for release](#failure-draft-mistaken-for-release), [Wrong copy unnoticed](#risk-wrong-copy-unnoticed), [Draft reported as release](#risk-draft-reported-as-release)
6. **How do I know it worked?** [Pin](#check-pin), [Release build](#check-release-build)
7. **What do I decide next?** [Publish the release build](#option-publish-the-release-build), [Hold and fix the reported problems](#option-hold-and-fix-the-reported-problems), [Publish the release build](#option-publish-the-release-build), [Rebuild in release mode](#option-rebuild-in-release-mode), [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release), [Escalate to the Dependency Owner](#option-escalate-to-the-dependency-owner)

Or read it all in order: [every story](#all-the-stories), or [how to read the map](#how-to-read-the-map).

## Starting a run and finding results

The builder handed this process over to run. This is how a run starts, where its results are and who to turn to.

- **A run starts:** A change to a guide's source files in its repository.
- **Results are at:** The checks of the change, as a comment titled "Made Easy release build" that holds the report.
- **Told when it stops or needs someone:** Dependency Owner

## What the runtime AI agent may do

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

## Where a person is needed

Every place a person is asked to do something, and why it cannot be the AI agent. The fewer there are, the better.

### Runtime

No person is needed. It runs on its own.

## The decision

This book is for the person who reads what comes out. The job it makes easy is **publishing a guide that people can decide from and an AI agent can follow, using Made Easy**. Made Easy takes a small bundle of Markdown and YAML files and produces two guides from it: a human guide, for the people who decide and act, and an AI agent guide, written for the agent that does the work. Both come from the same source, so they cannot drift apart. Each can be built as a web page, a PDF or pure Markdown.

Nobody is asked to do anything while a build runs. When a guide changes, the [Runtime AI agent](#ai-agent-runtime-ai-agent) checks it, builds it in release mode and reports what it found; the person who set the process up decided once what it may do. The [Documentation Owner](#person-documentation-owner) owns the decision at the end of the job: _is this guide ready to publish?_ That is a real decision with a real cost. A guide published too early sends people and an AI agent down a path that was never checked, and a guide held back too long delays work that is waiting for it.

Made Easy exists to make that decision easy to take. It does not decide for you. It checks the bundle against a recipe, states every problem with its file and line, and refuses to produce a release while any blocking problem remains. What it leaves to you is the judgement the checks cannot make: whether the guide says the right thing.

Two facts must hold before you decide. First, the package that ran the checks must be exactly the approved release, because a different build of the tooling may apply different rules. Second, the release build must really have run in release mode, because a draft build looks finished but is private, watermarked and incomplete by design.

**Decision** · Is this guide ready to publish?
- **Job:** Publish a guide that passes every release check, built by the approved Made Easy release.
- **Decision owner:** [Documentation Owner (human)](#person-documentation-owner)
- **Depends on:**
  - The tooling that ran is exactly the approved @x12i/made-easy release.
  - The build ran in release mode and its manifest reports a complete, public result.

**Options**

1. **[Publish the release build](#option-publish-the-release-build)** (accept) — decided by [Documentation Owner (human)](#person-documentation-owner). People and the AI agent start using the guides as written, so a mistake now reaches both of them.
2. **[Hold and fix the reported problems](#option-hold-and-fix-the-reported-problems)** (rerun) — decided by [Documentation Owner (human)](#person-documentation-owner). Publication waits for another validation and build, which costs time but nothing else.

## How a run works

Four stages make up a run, and none of them is a person. When a guide changes, a [Runtime AI agent](#ai-agent-runtime-ai-agent) installs exactly the approved release into an empty directory, validates the bundle in release mode, builds the guides and reports back. Every stage reads the bundle and writes only to a temporary or output directory, so the source is never changed by a build. What you do comes after: you read the report and decide.

The journey below is drawn from the same job map, brief and checks the rest of this book uses, so it cannot disagree with them. Each lane is one party and each step sits in the lane of whoever does it. A person is blue with a solid border, the AI agent is orange with a double border, and a system is gray with a dashed border. Colour is never the only cue: every party keeps its name, and the border and shape say the same thing in a black-and-white print or a screen reader.

**The journey**

```mermaid
flowchart TB
  subgraph lane_runtime_agent["Runtime AI agent (AI agent)"]
    direction TB
    s1["1. Install<br/>Writes local files; may stop and ask"]
    s2["2. Validate<br/>Reads only"]
    s3["3. Build<br/>Writes local files"]
    s4["4. Report back<br/>Reads only"]
  end
  s1 --> s2
  s2 --> s3
  s3 --> s4
  classDef human fill:#e6f0fa,stroke:#0b5cad,stroke-width:2px,color:#083d73
  classDef agent fill:#fdeede,stroke:#b34700,stroke-width:4px,color:#7a3000
  classDef system fill:#eceff2,stroke:#4d5864,stroke-width:2px,stroke-dasharray:5 3,color:#333b44
  class s1,s2,s3,s4 agent
```

It starts from: Guide bundle; Approved release.

1. [Runtime AI agent](#ai-agent-runtime-ai-agent) (AI agent; writes local files): [Install](#step-1-install) — Install the exact pinned release into an empty directory and read its version and integrity back from the lockfile. It touches: A new temporary directory; The public npm registry, read only. [Runtime AI agent](#ai-agent-runtime-ai-agent) [stops and asks](#pause-stop-on-wrong-copy) [Dependency Owner](#person-dependency-owner) when: The installed Made Easy version or integrity differs from the approved pin. [If it goes wrong](#failure-wrong-copy): The installed version or integrity differs from the approved pin (recovered by [Runtime AI agent](#ai-agent-runtime-ai-agent)).
2. [Runtime AI agent](#ai-agent-runtime-ai-agent) (AI agent; reads only): [Validate](#step-2-validate) — Check the bundle in release mode and collect every located diagnostic. It touches: The guide bundle. [If it goes wrong](#failure-blocking-diagnostics): Release validation reports errors such as remaining placeholders or stale pins (recovered by [Documentation Owner](#person-documentation-owner)).
3. [Runtime AI agent](#ai-agent-runtime-ai-agent) (AI agent; writes local files): [Build](#step-3-build) — Produce the human guide, the AI agent guide, the manifest and the ZIP in release mode. It touches: A new, empty output directory. [If it goes wrong](#failure-draft-mistaken-for-release): The build ran in draft mode, so the output is private, watermarked and incomplete (recovered by [Runtime AI agent](#ai-agent-runtime-ai-agent)).
4. [Runtime AI agent](#ai-agent-runtime-ai-agent) (AI agent; reads only): [Report back](#step-4-report-back) — Return the manifest facts and the diagnostics, with the evidence for each acceptance check. It touches: Nothing. It returns text only.

It ends with: [The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP](#output-the-human-guide-and-the-ai-agent-guide-html-pdf-or-markdown-the-manifest-and-the-zip).

[Dependency Owner](#person-dependency-owner) can stop the run at any time: The Dependency Owner cancels the run in the tool that started it.

A **bundle** is a folder with a handful of known files. `guide.yaml` pins the recipe and theme and lists the chapters of every book. The book you are reading is the one for the person who reads each outcome: six Markdown chapters, the decision, how a run works, who does what, the AI agent, reviewing the evidence and the next decision, and the stories behind each link. The Runtime AI agent works from its own guide, written for it. Beside them sit `brief.yaml` for the assignment and authority, `checks.yaml` for the acceptance checks and two worked results, `sources.yaml` for evidence and `assets.yaml` for images.

The books split cleanly. This book tells you what comes out, what to verify and what to decide, and says in one short chapter who the AI agent is; it never teaches the agent how to do the work. The AI agent's guide is written to the agent in the second person and never asks it to decide anything a person owns. Neither is a copy of the other.

Structured parts of a chapter live in fenced `made-easy` blocks: decisions, job maps, pause rules, evidence comparisons and so on. Because they are typed, the validator can say exactly which field is missing and where, and every book renders the same facts the same way.

Validation runs in two modes. In **draft** mode placeholders and missing pieces are warnings, so work can go on incrementally. In **release** mode the same findings are errors and the build refuses to produce publishable output. The mode a build ran in is recorded in the manifest, which is how a reviewer can tell a draft from a release.

**Job map**
Inputs:
- Guide bundle
- Approved release

Stages:
1. [AI agent: Runtime AI agent] [Install](#step-1-install) {Writes local files: A new temporary directory; The public npm registry, read only} — Install the exact pinned release into an empty directory and read its version and integrity back from the lockfile.
2. [AI agent: Runtime AI agent] [Validate](#step-2-validate) {Reads only: The guide bundle} — Check the bundle in release mode and collect every located diagnostic.
3. [AI agent: Runtime AI agent] [Build](#step-3-build) {Writes local files: A new, empty output directory} — Produce the human guide, the AI agent guide, the manifest and the ZIP in release mode.
4. [AI agent: Runtime AI agent] [Report back](#step-4-report-back) {Reads only: Nothing. It returns text only.} — Return the manifest facts and the diagnostics, with the evidence for each acceptance check.

Outputs:
- [The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP](#output-the-human-guide-and-the-ai-agent-guide-html-pdf-or-markdown-the-manifest-and-the-zip)

Side effects:
- Writes only to a temporary directory and a new output directory, and leaves any existing output untouched on failure.

Failure points:
- The installed version or integrity differs from the approved pin. [Story](#failure-wrong-copy) _Read it as:_ The checks ran on a different copy of Made Easy, so they say nothing about the approved release. _Recovery:_ Reinstall the exact pin into an empty directory and start again. (by [Runtime AI agent (AI agent)](#ai-agent-runtime-ai-agent))
- Release validation reports errors such as remaining placeholders or stale pins. [Story](#failure-blocking-diagnostics) _Read it as:_ The guide is not ready. The report is the work list, not a failure of the tool. _Recovery:_ Fix each located problem and validate again. (by [Documentation Owner (human)](#person-documentation-owner))
- The build ran in draft mode, so the output is private, watermarked and incomplete. [Story](#failure-draft-mistaken-for-release) _Read it as:_ Nothing was published even though files exist. The manifest says so. _Recovery:_ Rebuild with release mode and a public audience. (by [Runtime AI agent (AI agent)](#ai-agent-runtime-ai-agent))

How the AI agent could go wrong:
- The AI agent builds with whichever Made Easy it finds first and reports success without reading back the installed version and integrity. [Story](#risk-wrong-copy-unnoticed) _You would see it in:_ [check-pin](#check-pin) _Guard against it:_ The lockfile in the clean directory is an artifact anyone can open, and the check needs both the version and the integrity to equal the pin.
- The AI agent reports a draft build as a release because every output file exists. [Story](#risk-draft-reported-as-release) _You would see it in:_ [check-release-build](#check-release-build) _Guard against it:_ The manifest in the output directory states the mode, visibility and completeness, and the check reads them from there rather than from the list of files.

## Who does what

Nobody is asked to do anything while a run happens, and keeping the parties apart is what makes the result trustworthy. The [Runtime AI agent](#ai-agent-runtime-ai-agent) installs, validates, builds and reports, and stops whenever a pause rule says so. The [Dependency Owner](#person-dependency-owner), who set the process up, decided once what the agent may do and is the one told when a run stops. The [Documentation Owner](#person-documentation-owner) reads what comes out. The two columns below keep the people's part and the AI agent's part apart: nothing in one column is done by the other.

The Documentation Owner never needs to run a command. Their part is to read this guide, judge whether the guide it is about says the right thing, and decide what to do with the outcome. Everything mechanical is delegated, and the pause rule below is the only moment the AI agent hands control back before finishing.

**Who does what**

- [Dependency Owner (human)](#person-dependency-owner) — Sets the process up. Confirms which Made Easy release and registry integrity are approved, decides what the AI agents may do and accepts what will run.
- [Documentation Owner (human)](#person-documentation-owner) — Reads the outcome of each release build, judges whether the guide says the right thing and decides what to do with it. Nobody asks them to do anything while a build runs.
- [Runtime AI agent (AI agent)](#ai-agent-runtime-ai-agent) — Installs the approved release into a clean directory, validates and builds the guides in release mode, and reports the manifest facts and every diagnostic. Never edits the guide and never decides whether it is published.

#### What you do and decide

**What you provide**

- Guide bundle — [Documentation Owner (human)](#person-documentation-owner) _[Required]_
- Approved Made Easy version — [Dependency Owner (human)](#person-dependency-owner) _[Required]_
- Approved integrity — [Dependency Owner (human)](#person-dependency-owner) _[Required]_

**What you decide**

- Is this guide ready to publish? — [Documentation Owner (human)](#person-documentation-owner)
  - Options: Publish the release build; Hold and fix the reported problems
- What should happen next with this guide? — [Documentation Owner (human)](#person-documentation-owner)
  - Options: Publish the release build; Rebuild in release mode; Authorize a newer Made Easy release; Escalate to the Dependency Owner

**When the agent stops and asks you**

- The installed Made Easy version or integrity differs from the approved pin. — [Dependency Owner (human)](#person-dependency-owner)
  - It asks: Is the installed version the one that was approved, or has the approval record changed?
  - If you do not answer: Keep waiting and report the outcome as not proven. Do not build a release.
  - Meanwhile it may: Validating the bundle, so its diagnostics can be reported as unproven.
  - It resumes when: The exact pin is installed into an empty directory.

**How you stop it**

- The Dependency Owner cancels the run in the tool that started it. — [Dependency Owner (human)](#person-dependency-owner)
  - What the agent does when stopped: Stop at the next safe point, delete the temporary directory and report which stage was reached.

**What you check**

- The installed @x12i/made-easy version and registry integrity read back from the lockfile. _[You can open the artifact]_
  - Passes when: Both the version and the integrity equal the approved pin.
- The mode, visibility and complete fields in manifest.json of the build output. _[The agent reports it]_
  - Passes when: The mode is release, the visibility is public and complete is true.

#### What the AI agent does and decides

**What the agent does**

- Install — [Runtime AI agent (AI agent)](#ai-agent-runtime-ai-agent) _[Writes local files]_
  - Touches: A new temporary directory; The public npm registry, read only
  - What it involves: Install the exact pinned release into an empty directory and read its version and integrity back from the lockfile.
- Validate — [Runtime AI agent (AI agent)](#ai-agent-runtime-ai-agent) _[Reads only]_
  - Touches: The guide bundle
  - What it involves: Check the bundle in release mode and collect every located diagnostic.
- Build — [Runtime AI agent (AI agent)](#ai-agent-runtime-ai-agent) _[Writes local files]_
  - Touches: A new, empty output directory
  - What it involves: Produce the human guide, the AI agent guide, the manifest and the ZIP in release mode.
- Report back — [Runtime AI agent (AI agent)](#ai-agent-runtime-ai-agent) _[Reads only]_
  - Touches: Nothing. It returns text only.
  - What it involves: Return the manifest facts and the diagnostics, with the evidence for each acceptance check.

**What it may read**

- The guide bundle and the public npm registry.

**What it may change**

- A temporary directory and a new output directory. Never the guide source.

**What it may decide on its own**

- Where the temporary and output directories are created, as long as the output directory is new and empty.
- How to word the report and the gaps, within what the manifest and the diagnostics show.

**What it must never do**

- Edit the guide to make a diagnostic disappear.
- Build a release with any copy of Made Easy other than the approved one.
- Describe a draft build as a release.
- Overwrite or delete an output directory that already exists.
- Stop and tell the Dependency Owner before doing anything this brief does not list. _[If something is not listed]_

**What it tells you afterwards**

- Manifest facts
  - Detail: The mode, visibility and completeness from manifest.json.
- Diagnostics
  - Detail: Every error and warning with its file and line, exactly as reported.
- Installed copy
  - Detail: The installed version and integrity read back from the lockfile.
- Gaps
  - Detail: Anything that could not be established, stated as a gap rather than guessed.
- The decisions it took on its own, and why _[Always]_
- The assumptions it made _[Always]_
- Where it deviated from its guide _[Always]_

**How the agent could go wrong, and how you would see it**

- The AI agent builds with whichever Made Easy it finds first and reports success without reading back the installed version and integrity.
  - You would see it in: check-pin — The installed @x12i/made-easy version and registry integrity read back from the lockfile.
  - Guard against it: The lockfile in the clean directory is an artifact anyone can open, and the check needs both the version and the integrity to equal the pin.
- The AI agent reports a draft build as a release because every output file exists.
  - You would see it in: check-release-build — The mode, visibility and complete fields in manifest.json of the build output.
  - Guard against it: The manifest in the output directory states the mode, visibility and completeness, and the check reads them from there rather than from the list of files.

**Delegated work** — [Runtime AI agent (AI agent)](#ai-agent-runtime-ai-agent): Install the pinned release, validate and build in release mode, and report the manifest facts and any diagnostics.

**Pause rule `stop-on-wrong-copy`** [Story](#pause-stop-on-wrong-copy)

- Pause when: The installed Made Easy version or integrity differs from the approved pin.
- Decision owner: [Dependency Owner (human)](#person-dependency-owner)
- The agent asks: Is the installed version the one that was approved, or has the approval record changed?
- If nobody answers: Keep waiting and report the outcome as not proven. Do not build a release.
- May continue: Validating the bundle, so its diagnostics can be reported as unproven.
- Resume when: The exact pin is installed into an empty directory.

> **Exception: Urgent corrections** If a published guide contains an error that could cause harm, the Documentation Owner may withdraw it at once without a new release build. Withdrawal is a human decision made after a run, outside it; the correction still goes through the normal release path before the guide is published again.

## Your AI agent

An AI agent does the install, validate and build stages of every run. It works from its own guide, written for it, so you do not need to read that guide to use this one. This chapter is the hand-over card: who the agent is, what it was given and what you get back. The agent's guide is built from the same bundle as this one, as `agent-guide.md` and as a web page, so the two cannot drift apart.

Read the card to check three things: what the agent may read and change, when it will stop and tell the [Dependency Owner](#person-dependency-owner), and what it has to hand back. If anything on it surprises you, tell the Dependency Owner rather than the agent: the brief is the one written record of what the agent is allowed to do, and only the person who set the process up can change it.

**Your AI agent** — Runtime AI agent

Installs the approved release into a clean directory, validates and builds the guides in release mode, and reports the manifest facts and every diagnostic. Never edits the guide and never decides whether it is published.

Its job: A release-mode build of the guides by the approved Made Easy release, with the manifest facts and every diagnostic reported, or a stated reason it is not proven.

**What you hand over**

- [Guide bundle](#input-guide-bundle)
- [Approved Made Easy version](#input-approved-made-easy-version)
- [Approved integrity](#input-approved-integrity)

**What it asks you before doing**

_Nothing needs your approval._

It also stops and asks you in 1 other situation.

**What comes back to you**

- Manifest facts
- Diagnostics
- Installed copy
- Gaps
- The decisions it took on its own, the assumptions it made, and where it deviated

The most serious thing it may do: writes local files.

What it may decide on its own, what it may change and what it must never do are set out in “Who does what”.

**What it can do, step by step**

1. [Step 1: Install](#step-1-install) — Install a pinned npm release, version 1.0.0
   - **What it does to the world:** Writes local files
   - **It touches:** A new temporary directory; The public npm registry, read only
   - **It needs from you:** [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
   - **It stops and asks when:** The installed version or integrity differs from the approved one
   - **Where it comes from:** Shared (@x12i/made-easy, version 1.0.0). Approved by [Dependency Owner](#person-dependency-owner) on 2026-11-07T09:00:00Z.
   - **For the AI agent, optional:** [how it does this](../runtime/agent-guide.md#ability-install-a-pinned-npm-release)
2. [Step 2: Validate](#step-2-validate) — Validate the guide bundle, version 1.0.0
   - **What it does to the world:** Reads only
   - **It touches:** The guide bundle
   - **It needs from you:** [Guide bundle](#input-guide-bundle)
   - **It stops and asks when:** Release validation reports errors
   - **For the AI agent, optional:** [how it does this](../runtime/agent-guide.md#ability-validate-the-guide-bundle)
3. [Step 3: Build](#step-3-build) — Build the release guides, version 1.0.0
   - **What it does to the world:** Writes local files
   - **It touches:** A new, empty output directory
   - **It needs from you:** [Guide bundle](#input-guide-bundle)
   - **It stops and asks when:** A new output directory cannot be created
   - **For the AI agent, optional:** [how it does this](../runtime/agent-guide.md#ability-build-the-release-guides)
4. [Step 4: Report back](#step-4-report-back) — Report the release build, version 1.0.0
   - **What it does to the world:** Reads only
   - **It touches:** Nothing. It returns text only.
   - **It stops and asks when:** An acceptance check cannot be established from the evidence
   - **For the AI agent, optional:** [how it does this](../runtime/agent-guide.md#ability-report-the-release-build)

Runtime AI agent works from its own guide, written for it: `../runtime/agent-guide.md` (revision `3a82bc6828f2`).

## Reviewing the evidence

Two outcomes of the same job follow. In the first, the approved release built the guides in release mode and the manifest reports a complete, public result. In the second, the approved release also ran and every file is present, yet the build was a draft. Both are judged against the same two acceptance checks.

The second outcome is the one to study. It produces the guides, PDFs and a ZIP, and nothing about the file list says anything is wrong. A reader who only checks that the files exist would accept it. The manifest tells the truth: the mode is draft, the visibility is private and the result is marked incomplete. That is why the release-build check is the decisive one, and why you can check it yourself instead of trusting the AI agent's word: open `manifest.json` and read three fields.

Treat a partial result with the same suspicion. A build that produced the HTML but could not produce a PDF is private and incomplete unless partial output was explicitly allowed, and even then it is never a release.

#### Result: A genuine release build

**Verdict:** ✔ Usable

- [check-pin](#check-pin): ✔ Pass — The lockfile shows @x12i/made-easy 0.2.0 with the approved sha512 integrity.
- [check-release-build](#check-release-build): ✔ Pass — manifest.json reports mode release, visibility public and complete true.

#### Result: A plausible failure from a draft build

**Verdict:** ✖ Invalid

- [check-pin](#check-pin): ✔ Pass — The lockfile shows @x12i/made-easy 0.2.0 with the approved sha512 integrity.
- [check-release-build](#check-release-build): ✖ Fail — manifest.json reports mode draft, visibility private and complete false.

## The next decision

With the evidence reviewed, the [Documentation Owner](#person-documentation-owner) chooses one of four next steps. A genuine release build supports publishing; the draft build supports a rerun, and a copy of the tooling that does not match the pin supports an escalation to the [Dependency Owner](#person-dependency-owner).

Each choice names who decides and the evidence behind it, so the decision can be read back later without asking anyone. Publishing is the only choice that reaches people and the AI agent, which is why it rests on the release-build check and a manifest that says release, public and complete. Rebuilding is cheap and safe, so when in doubt about the manifest, rebuild. Authorizing a newer release is a different kind of decision, and it is not yours: it grants the AI agent new tooling, so only the Dependency Owner can make it. It restarts the approval, the pin and the verification of the runnable example, and nothing runs on the new release until the Dependency Owner accepts again.

**Decision** · What should happen next with this guide?
- **Decision owner:** [Documentation Owner (human)](#person-documentation-owner)

**Options**

1. **[Publish the release build](#option-publish-the-release-build)** (accept) — decided by [Documentation Owner (human)](#person-documentation-owner). People and the AI agent start using the guides, so any remaining mistake reaches both of them. _Evidence: check:check-release-build, result:result-release-build_
2. **[Rebuild in release mode](#option-rebuild-in-release-mode)** (rerun) — decided by [Documentation Owner (human)](#person-documentation-owner). Costs one more build; nothing is published until the manifest confirms a complete, public release. _Evidence: check:check-release-build, result:result-draft-build_
3. **[Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release)** (authorize) — decided by [Dependency Owner (human)](#person-dependency-owner). Starts a new approval, and the AI agent guide is pinned and verified again for that release before anything runs on it. _Evidence: check:check-pin_
4. **[Escalate to the Dependency Owner](#option-escalate-to-the-dependency-owner)** (escalate) — decided by [Dependency Owner (human)](#person-dependency-owner). They explain why a different copy of the tooling ran before anyone decides. _Evidence: result:result-draft-build_

## All the stories

Every step, person, approval, pause, failure, risk, check and option has a short story. Each says what it is and links to the people, steps and evidence around it.

**Steps.** [Step 1: Install](#step-1-install) · [Step 2: Validate](#step-2-validate) · [Step 3: Build](#step-3-build) · [Step 4: Report back](#step-4-report-back)

**People.** [Dependency Owner](#person-dependency-owner) · [Documentation Owner](#person-documentation-owner) · [Runtime AI agent](#ai-agent-runtime-ai-agent)

**Inputs.** [Guide bundle](#input-guide-bundle) · [Approved Made Easy version](#input-approved-made-easy-version) · [Approved integrity](#input-approved-integrity)

**Outputs.** [The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP](#output-the-human-guide-and-the-ai-agent-guide-html-pdf-or-markdown-the-manifest-and-the-zip)

**Pauses.** [Stop on wrong copy](#pause-stop-on-wrong-copy)

**Failures.** [Wrong copy](#failure-wrong-copy) · [Blocking diagnostics](#failure-blocking-diagnostics) · [Draft mistaken for release](#failure-draft-mistaken-for-release)

**Risks.** [Wrong copy unnoticed](#risk-wrong-copy-unnoticed) · [Draft reported as release](#risk-draft-reported-as-release)

**Mechanisms.** [Two guides from one source](#mechanism-two-guides-from-one-source) · [Draft and release modes](#mechanism-draft-and-release-modes) · [Pure Markdown guides](#mechanism-pure-markdown-guides) · [One colour system](#mechanism-one-colour-system)

**Checks.** [Pin](#check-pin) · [Release build](#check-release-build)

**Options.** [Publish the release build](#option-publish-the-release-build) · [Hold and fix the reported problems](#option-hold-and-fix-the-reported-problems) · [Publish the release build](#option-publish-the-release-build) · [Rebuild in release mode](#option-rebuild-in-release-mode) · [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release) · [Escalate to the Dependency Owner](#option-escalate-to-the-dependency-owner)

### How to read the map

The map shows the whole job as a row of steps, in the order they happen. Every shape on it is a link: select one to read its story.

- **A step** is a box with its number. Its colour says who does it: a person, the AI agent or a system.
- **A person** on a step is the one who does it or decides it. Select the name to read what they are responsible for.
- **A pause** (the ? marker) is a place where the AI agent stops and asks a person before it goes on.
- **An approval** (the A marker) is something the AI agent may not do until a named person says yes.
- **A failure** (the ! marker) is a place the job can go wrong.
- **Start and Done** mark where the job begins and what it ends with.

A story says what the thing is, who is involved, what you supply, what could go wrong and how you would see it. It always ends with a way up (the chapter it belongs to), a way back to the map and a way back to the start.

[Back to the map](#how-a-run-works) · [Start here](#start-here)

### Step 1: Install

*Step 1 of 4*

Install the exact pinned release into an empty directory and read its version and integrity back from the lockfile.

- **What it does to the world:** Writes local files
- **It touches:** A new temporary directory; The public npm registry, read only
- **Its ability:** Install a pinned npm release, version 1.0.0
- **It needs from you:** [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
- **It stops and asks when:** The installed version or integrity differs from the approved one
- **Where it comes from:** Shared (@x12i/made-easy, version 1.0.0). Approved by [Dependency Owner](#person-dependency-owner) on 2026-11-07T09:00:00Z.
- **For the AI agent, optional:** [how it does this](../runtime/agent-guide.md#ability-install-a-pinned-npm-release)
- **Done by:** [Runtime AI agent](#ai-agent-runtime-ai-agent)
- **It stops and asks when:** [Stop on wrong copy](#pause-stop-on-wrong-copy)
- **If it goes wrong:** [Wrong copy](#failure-wrong-copy)
- **You can check it yourself:** [Pin](#check-pin)
- **Next:** [Step 2: Validate](#step-2-validate)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Step 2: Validate

*Step 2 of 4*

Check the bundle in release mode and collect every located diagnostic.

- **What it does to the world:** Reads only
- **It touches:** The guide bundle
- **Its ability:** Validate the guide bundle, version 1.0.0
- **It needs from you:** [Guide bundle](#input-guide-bundle)
- **It stops and asks when:** Release validation reports errors
- **For the AI agent, optional:** [how it does this](../runtime/agent-guide.md#ability-validate-the-guide-bundle)
- **Done by:** [Runtime AI agent](#ai-agent-runtime-ai-agent)
- **If it goes wrong:** [Blocking diagnostics](#failure-blocking-diagnostics)
- **Next:** [Step 3: Build](#step-3-build)
- **Comes after:** [Step 1: Install](#step-1-install)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Step 3: Build

*Step 3 of 4*

Produce the human guide, the AI agent guide, the manifest and the ZIP in release mode.

- **What it does to the world:** Writes local files
- **It touches:** A new, empty output directory
- **Its ability:** Build the release guides, version 1.0.0
- **It needs from you:** [Guide bundle](#input-guide-bundle)
- **It stops and asks when:** A new output directory cannot be created
- **For the AI agent, optional:** [how it does this](../runtime/agent-guide.md#ability-build-the-release-guides)
- **Done by:** [Runtime AI agent](#ai-agent-runtime-ai-agent)
- **If it goes wrong:** [Draft mistaken for release](#failure-draft-mistaken-for-release)
- **You can check it yourself:** [Release build](#check-release-build)
- **Next:** [Step 4: Report back](#step-4-report-back)
- **Comes after:** [Step 2: Validate](#step-2-validate)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Step 4: Report back

*Step 4 of 4*

Return the manifest facts and the diagnostics, with the evidence for each acceptance check.

- **What it does to the world:** Reads only
- **It touches:** Nothing. It returns text only.
- **Its ability:** Report the release build, version 1.0.0
- **It stops and asks when:** An acceptance check cannot be established from the evidence
- **For the AI agent, optional:** [how it does this](../runtime/agent-guide.md#ability-report-the-release-build)
- **Done by:** [Runtime AI agent](#ai-agent-runtime-ai-agent)
- **Ends with:** [The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP](#output-the-human-guide-and-the-ai-agent-guide-html-pdf-or-markdown-the-manifest-and-the-zip)
- **Comes after:** [Step 3: Build](#step-3-build)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Person: Dependency Owner

*Person*

Sets the process up. Confirms which Made Easy release and registry integrity are approved, decides what the AI agents may do and accepts what will run.

- **Kind:** Human
- **Supplies:** [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
- **Decides when it stops:** [Stop on wrong copy](#pause-stop-on-wrong-copy)
- **Decides:** [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release), [Escalate to the Dependency Owner](#option-escalate-to-the-dependency-owner)

Up: [Who does what](#who-does-what) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Person: Documentation Owner

*Person*

Reads the outcome of each release build, judges whether the guide says the right thing and decides what to do with it. Nobody asks them to do anything while a build runs.

- **Kind:** Human
- **Supplies:** [Guide bundle](#input-guide-bundle)
- **Recovers:** [Blocking diagnostics](#failure-blocking-diagnostics)
- **Decides:** [Publish the release build](#option-publish-the-release-build), [Hold and fix the reported problems](#option-hold-and-fix-the-reported-problems), [Publish the release build](#option-publish-the-release-build), [Rebuild in release mode](#option-rebuild-in-release-mode)
- **Reviews:** [The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP](#output-the-human-guide-and-the-ai-agent-guide-html-pdf-or-markdown-the-manifest-and-the-zip)
- **Mechanisms to understand:** [Two guides from one source](#mechanism-two-guides-from-one-source), [Draft and release modes](#mechanism-draft-and-release-modes), [Pure Markdown guides](#mechanism-pure-markdown-guides), [One colour system](#mechanism-one-colour-system)

Up: [Who does what](#who-does-what) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### AI agent: Runtime AI agent

*AI agent*

Installs the approved release into a clean directory, validates and builds the guides in release mode, and reports the manifest facts and every diagnostic. Never edits the guide and never decides whether it is published.

- **Kind:** AI agent
- **Does:** [Step 1: Install](#step-1-install), [Step 2: Validate](#step-2-validate), [Step 3: Build](#step-3-build), [Step 4: Report back](#step-4-report-back)
- **Recovers:** [Wrong copy](#failure-wrong-copy), [Draft mistaken for release](#failure-draft-mistaken-for-release)

Up: [Who does what](#who-does-what) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Input: Guide bundle

*Input*

- **Example:** ./my-guide
- **Shown in the blank template as:** \<path to the guide folder>
- **Required:** Yes
- **Supplied by:** [Documentation Owner](#person-documentation-owner)

Up: [Who does what](#who-does-what) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Input: Approved Made Easy version

*Input*

- **Example:** 0.2.0
- **Shown in the blank template as:** \<exact version>
- **Required:** Yes
- **Supplied by:** [Dependency Owner](#person-dependency-owner)

Up: [Who does what](#who-does-what) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Input: Approved integrity

*Input*

- **Example:** sha512-II7uBxQpQs++RGXmOtfw5w8ICnlc+15kkQGaIryx3qCCLGK25t4j0IruSm/r/Hdp+EVx97abqnHE9hPRVuMFOA==
- **Shown in the blank template as:** \<sha512-... integrity>
- **Required:** Yes
- **Supplied by:** [Dependency Owner](#person-dependency-owner)

Up: [Who does what](#who-does-what) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Output: The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP

*Output*

- **Comes from:** [Step 4: Report back](#step-4-report-back)
- **Reviewed by:** [Documentation Owner](#person-documentation-owner)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Pause: Stop on wrong copy

*Pause*

The installed Made Easy version or integrity differs from the approved pin.

- **Can stop and ask during:** [Step 1: Install](#step-1-install)
- **The AI agent asks:** Is the installed version the one that was approved, or has the approval record changed?
- **Work that may continue meanwhile:** Validating the bundle, so its diagnostics can be reported as unproven.
- **Resumes when:** The exact pin is installed into an empty directory.
- **If nobody answers:** Keep waiting and report the outcome as not proven. Do not build a release.
- **Decided by:** [Dependency Owner](#person-dependency-owner)

Up: [Who does what](#who-does-what) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Failure: Wrong copy

*Failure*

The installed version or integrity differs from the approved pin.

The Made Easy that ran is not the release that was approved, so even a clean report would say nothing about it. Nothing is wrong with the guides themselves; what failed is the proof. The AI agent stops, shows the installed and the approved version and integrity side by side, and tells [the Dependency Owner](#person-dependency-owner), who knows whether the approval has changed. [Pin](#check-pin) is where it is caught.

- **Can fail during:** [Step 1: Install](#step-1-install)
- **How to read it:** The checks ran on a different copy of Made Easy, so they say nothing about the approved release.
- **Recovery:** Reinstall the exact pin into an empty directory and start again.
- **Recovered by:** [Runtime AI agent](#ai-agent-runtime-ai-agent)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Failure: Blocking diagnostics

*Failure*

Release validation reports errors such as remaining placeholders or stale pins.

Release validation found problems such as a leftover placeholder or a pin that went stale. This is the tool doing its job: the guide is not ready, and the report is the work list. The AI agent reports every problem with its file and line and does not edit the guide to make them go away. [The Documentation Owner](#person-documentation-owner) fixes them, then the next run checks the guide again. It is found at [the validation step](#step-2-validate).

- **Can fail during:** [Step 2: Validate](#step-2-validate)
- **How to read it:** The guide is not ready. The report is the work list, not a failure of the tool.
- **Recovery:** Fix each located problem and validate again.
- **Recovered by:** [Documentation Owner](#person-documentation-owner)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Failure: Draft mistaken for release

*Failure*

The build ran in draft mode, so the output is private, watermarked and incomplete.

Every output file exists, so the build looks finished, but it was made in draft mode: it is private, watermarked and incomplete. Nothing has been published, whatever the file list suggests. The manifest says so, and [Release build](#check-release-build) reads it. The AI agent rebuilds in release mode for a public audience and reads the manifest again.

- **Can fail during:** [Step 3: Build](#step-3-build)
- **How to read it:** Nothing was published even though files exist. The manifest says so.
- **Recovery:** Rebuild with release mode and a public audience.
- **Recovered by:** [Runtime AI agent](#ai-agent-runtime-ai-agent)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Risk: Wrong copy unnoticed

*Risk*

The AI agent builds with whichever Made Easy it finds first and reports success without reading back the installed version and integrity.

The risk is quiet: the AI agent builds with whichever Made Easy it finds first and reports success, and nobody learns it was not the approved release. It is closed by making the AI agent read the installed version and integrity back from the lockfile and compare them with the approval ([Pin](#check-pin)). Its own word is not the proof; the lockfile is.

- **Guard against it:** The lockfile in the clean directory is an artifact anyone can open, and the check needs both the version and the integrity to equal the pin.
- **You would see it in:** [Pin](#check-pin)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Risk: Draft reported as release

*Risk*

The AI agent reports a draft build as a release because every output file exists.

The risk is that the AI agent calls a draft build a release because every output file exists. The list of files cannot tell you; only the manifest can. That is why [Release build](#check-release-build) is read from the manifest, and why you are asked to open it yourself before you publish.

- **Guard against it:** The manifest in the output directory states the mode, visibility and completeness, and the check reads them from there rather than from the list of files.
- **You would see it in:** [Release build](#check-release-build)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Mechanism: Two guides from one source

*Mechanism*

The human guide and the AI agent guide are both rendered from the same bundle, and the brief pins the exact AI agent guide entries by digest.

The human guide and the AI agent guide are made from one bundle of files, so they cannot drift apart. The brief pins the exact AI agent guide the human guide refers to, and a change to either side shows up as a new revision. You read the human guide, the AI agent reads its own, and both say the same thing about what may be done.

- **How it works:** The human guide and the AI agent guide are both rendered from the same bundle, and the brief pins the exact AI agent guide entries by digest.
- **What it changes about the decision:** A stale pin blocks release, so the human guide never describes an AI agent guide that has since changed.
- **Matters most to:** [Documentation Owner](#person-documentation-owner)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Mechanism: Draft and release modes

*Mechanism*

The same checks run in both modes; only their severity changes.

The same checks run in a draft and in a release; only how seriously they are taken changes. In a draft a leftover placeholder or a stale pin is a warning, so work can go on. In a release it blocks the build, so nothing unfinished can be published. A draft says so on every page, and the manifest records which mode built it.

- **How it works:** The same checks run in both modes; only their severity changes.
- **What it changes about the decision:** A passing draft means the work can continue, while only a passing release means the guide can be published.
- **Matters most to:** [Documentation Owner](#person-documentation-owner)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Mechanism: Pure Markdown guides

*Mechanism*

Every build writes both guides as plain Markdown files, guide.md and agent-guide.md, with no front matter and no raw HTML, so an AI agent or any Markdown tool can read them.

Every build writes both guides as plain Markdown, `guide.md` and `agent-guide.md`, with no front matter and no raw HTML. A person or a tool can read them without a browser, and the Markdown-only build needs no browser at all and is complete on its own. It is the easiest way to give an AI agent its guide.

- **How it works:** Every build writes both guides as plain Markdown files, guide.md and agent-guide.md, with no front matter and no raw HTML, so an AI agent or any Markdown tool can read them. A build of only the Markdown guides (format md) is complete and needs no browser.
- **What it changes about the decision:** You can publish the Markdown guides on a machine with no browser, but then no PDF exists, so check the manifest for the formats that were built.
- **Matters most to:** [Documentation Owner](#person-documentation-owner)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Mechanism: One colour system

*Mechanism*

A person is blue, the AI agent is orange and a system is gray, in the web pages, the PDFs and the journey diagram, and each book is coloured for its reader.

A person is blue, the AI agent is orange and a system is gray, in the web pages, the PDFs and the journey diagram, and each book is coloured for its reader. Colour is never the only signal: the AI agent's shapes also have a heavier outline and a system's are dashed. When you see an orange card on a blue page, it describes what the AI agent does.

- **How it works:** A person is blue, the AI agent is orange and a system is gray, in the web pages, the PDFs and the journey diagram, and each book is coloured for its reader. The name, the border style and the shape always say the same thing.
- **What it changes about the decision:** You can see who does a step at a glance, and still tell in grayscale. Judge by the name and the border, not the colour alone.
- **Matters most to:** [Documentation Owner](#person-documentation-owner)

Up: [How a run works](#how-a-run-works) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Check: Pin

*Check*

The installed @x12i/made-easy version and registry integrity read back from the lockfile.

- **Looks at:** [Step 1: Install](#step-1-install)
- **Would expose:** [Wrong copy unnoticed](#risk-wrong-copy-unnoticed)
- **Evidence for:** [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release)
- **Recorded in:** A genuine release build, A plausible failure from a draft build
- **Where the evidence is:** package-lock.json in the clean directory the build ran in.
- **It passes when:** Both the version and the integrity equal the approved pin.
- **If the evidence is missing:** Report the installed copy as unknown and stop under stop-on-wrong-copy.
- **If the evidence contradicts it:** Report both values and stop under stop-on-wrong-copy.
- **Who establishes it:** You can open the artifact
- **Evidence you can open:** npm registry metadata for @x12i/made-easy (@x12i/made-easy@0.2.0), dist.integrity

Up: [Reviewing the evidence](#reviewing-the-evidence) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Check: Release build

*Check*

The mode, visibility and complete fields in manifest.json of the build output.

- **Looks at:** [Step 3: Build](#step-3-build)
- **Would expose:** [Draft reported as release](#risk-draft-reported-as-release)
- **Evidence for:** [Publish the release build](#option-publish-the-release-build), [Rebuild in release mode](#option-rebuild-in-release-mode)
- **Recorded in:** A genuine release build, A plausible failure from a draft build
- **Where the evidence is:** manifest.json in the output directory of the build.
- **It passes when:** The mode is release, the visibility is public and complete is true.
- **If the evidence is missing:** Report that no manifest was produced and treat the build as failed.
- **If the evidence contradicts it:** Report the manifest values and stop; do not infer a release from the file list.
- **Who establishes it:** The agent reports it
- **Evidence you can open:** Made Easy source repository and requirements (main), packages/core/src/build.ts

Up: [Reviewing the evidence](#reviewing-the-evidence) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Option: Publish the release build

*Option*

People and the AI agent start using the guides as written, so a mistake now reaches both of them.

Choosing this means people and the AI agent start using the guides exactly as built. There is no second review after this point, so the manifest is the last thing worth reading: it must say release, public and complete ([Release build](#check-release-build)). Choose it when the report is clean and you have opened the manifest yourself.

- **What kind of choice:** accept
- **Decided by:** [Documentation Owner](#person-documentation-owner)

Up: [The decision](#the-decision) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Option: Hold and fix the reported problems

*Option*

Publication waits for another validation and build, which costs time but nothing else.

Publication waits while the listed problems are fixed and the guide is validated and built again. It costs time and nothing else, because nothing has reached anyone yet. The report is the work list ([Blocking diagnostics](#failure-blocking-diagnostics)): every problem is a file and a line to open. When they are fixed, the next run starts from the beginning.

- **What kind of choice:** rerun
- **Decided by:** [Documentation Owner](#person-documentation-owner)

Up: [The decision](#the-decision) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Option: Publish the release build

*Option*

People and the AI agent start using the guides, so any remaining mistake reaches both of them.

You publish the build. People and the AI agent start using the guides as written, so any mistake that remains reaches both of them. You choose it on the strength of [Release build](#check-release-build) and of a build that really was a release, like A genuine release build. If what you are looking at resembles A plausible failure from a draft build, choose [rebuilding](#option-rebuild-in-release-mode) instead.

- **What kind of choice:** accept
- **Evidence:** [Release build](#check-release-build), A genuine release build
- **Decided by:** [Documentation Owner](#person-documentation-owner)

Up: [The next decision](#the-next-decision) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Option: Rebuild in release mode

*Option*

Costs one more build; nothing is published until the manifest confirms a complete, public release.

You ask for another build in release mode. It costs one more run, and nothing is published until the manifest confirms a complete, public release. Choose it when the evidence looks like A plausible failure from a draft build: every file is there, but the manifest says draft.

- **What kind of choice:** rerun
- **Evidence:** [Release build](#check-release-build), A plausible failure from a draft build
- **Decided by:** [Documentation Owner](#person-documentation-owner)

Up: [The next decision](#the-next-decision) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Option: Authorize a newer Made Easy release

*Option*

Starts a new approval, and the AI agent guide is pinned and verified again for that release before anything runs on it.

A newer release of Made Easy can only be approved by [the Dependency Owner](#person-dependency-owner), because it grants the AI agent new tooling. They confirm the new version and integrity, the AI agent guide is pinned and checked again for that release, and nothing runs on it until they accept again. Ask for it when the pin no longer matches what you want to be running ([Pin](#check-pin)); the decision is theirs.

- **What kind of choice:** authorize
- **Evidence:** [Pin](#check-pin)
- **Decided by:** [Dependency Owner](#person-dependency-owner)

Up: [The next decision](#the-next-decision) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

### Option: Escalate to the Dependency Owner

*Option*

They explain why a different copy of the tooling ran before anyone decides.

You pass the question to [the Dependency Owner](#person-dependency-owner) before anyone decides: why did a different copy of the tooling run? In A plausible failure from a draft build the pin held, so that build was a mistake in how it was run, not a wrong copy. Escalate when [Pin](#check-pin) itself fails, or when you cannot tell whose copy ran.

- **What kind of choice:** escalate
- **Evidence:** A plausible failure from a draft build
- **Decided by:** [Dependency Owner](#person-dependency-owner)

Up: [The next decision](#the-next-decision) · [Back to the map](#how-a-run-works) · [Start here](#start-here)

## Evidence and sources

### Claims

#### Claim: claim-release-gate

(supported) Release mode turns placeholders, stale pins, unverified examples and missing fields into blocking errors, and a draft build is private and incomplete.

- Made Easy source repository and requirements (main) — docs/made-easy-requirements.md
#### Claim: claim-published-pin

(supported) The pinned release is published on npm with the integrity recorded in the AI agent guide.

- npm registry metadata for @x12i/made-easy (@x12i/made-easy@0.2.0) — dist.integrity

### Sources

#### Source: npm registry metadata for @x12i/made-easy

Version @x12i/made-easy@0.2.0, registry, public. https://registry.npmjs.org/@x12i%2fmade-easy/0.2.0

#### Source: Made Easy source repository and requirements

Version main, repository, public. https://github.com/x12i/made-easy
