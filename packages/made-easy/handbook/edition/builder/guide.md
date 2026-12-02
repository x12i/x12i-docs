# Made Easy — Builder guide

> **Builder guide.** For the builder, who sets the process up and decides what the AI agents may do. Setup AI agent works from its own guide, written for it: `../setup/agent-guide.md` (revision `810db3beb609`).

- **Subject:** sdk · Made Easy
- **Scope:** Using the @x12i/made-easy SDK and CLI to turn one job into two guides from one source (a human guide for the people who decide and act, and an AI agent guide for the agent that does the work), prove they are ready, and publish them as web pages, PDFs or pure Markdown. It does not cover writing the guide's subject matter or hosting the Studio and API.
- **Job:** `made-easy-publish-guide`
- **Recipe:** `sdk.handbook@1.3.0`
- **Revision:** `b0e79bbf2712`
- **Guide:** `made-easy`

## Contents

1. [Start here](#start-here)
2. [Go-live](#go-live)
3. [What the setup AI agent may do](#what-the-setup-ai-agent-may-do)
4. [Where a person is needed](#where-a-person-is-needed)
5. [The decision](#the-decision)
6. [How the setup works](#how-the-setup-works)
7. [Who does what](#who-does-what)
8. [Your AI agent](#your-ai-agent)
9. [Reviewing the evidence](#reviewing-the-evidence)
10. [The next decision](#the-next-decision)
11. [All the stories](#all-the-stories)
12. [Evidence and sources](#evidence-and-sources)

## Start here

**What this guide is for.** Using the @x12i/made-easy SDK and CLI to turn one job into two guides from one source (a human guide for the people who decide and act, and an AI agent guide for the agent that does the work), prove they are ready, and publish them as web pages, PDFs or pure Markdown. It does not cover writing the guide's subject matter or hosting the Studio and API.

**When it is done.** A release build that has run once on the exact approved Made Easy release, ready to be handed over.

Every name, shape and step in this guide leads to a short story. Start with the question you have; each answer links further in.

### Who is who

- **[Dependency Owner](#person-dependency-owner)**: Sets the process up. Confirms which Made Easy release and registry integrity are approved, decides what the AI agents may do and accepts what will run.
  - Does: [Step 1: Confirm the approved release](#step-1-confirm-the-approved-release), [Step 3: Accept what will run](#step-3-accept-what-will-run)
  - Decides when it stops: [Stop on wrong copy](#pause-stop-on-wrong-copy)
  - Decides: [Hand over to run](#option-hand-over-to-run), [Hold and fix the dry run](#option-hold-and-fix-the-dry-run), [Hand over to run](#option-hand-over-to-run), [Rerun the dry run on a clean install](#option-rerun-the-dry-run-on-a-clean-install), [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release)
  - Recovers: [Pin not ready](#failure-pin-not-ready), [Wrong output](#failure-wrong-output), [Stale acceptance](#failure-stale-acceptance)
  - Reviews: [A release build that has run once on the exact pin, and the builder's acceptance](#output-a-release-build-that-has-run-once-on-the-exact-pin-and-the-builders-acceptance)
  - Supplies: [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
- **[Setup AI agent](#ai-agent-setup-ai-agent)**: Proves the build with one dry run on the exact approved release. Never accepts anything and never changes what the runtime AI agent may do.
  - Does: [Step 2: Dry run the build](#step-2-dry-run-the-build)

### The questions this guide answers

1. **What is the job, and what does done look like?** [The map](#how-the-setup-works), [A release build that has run once on the exact pin, and the builder's acceptance](#output-a-release-build-that-has-run-once-on-the-exact-pin-and-the-builders-acceptance)
2. **Who does what?** [Dependency Owner](#person-dependency-owner), [Setup AI agent](#ai-agent-setup-ai-agent)
3. **What will the AI agent do on its own, and when does it stop and ask?** [Stop on wrong copy](#pause-stop-on-wrong-copy)
4. **What do I have to hand over?** [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
5. **What can go wrong, and what then?** [Pin not ready](#failure-pin-not-ready), [Wrong output](#failure-wrong-output), [Stale acceptance](#failure-stale-acceptance), [Vacuous ready](#risk-vacuous-ready)
6. **How do I know it worked?** [Ready](#check-ready)
7. **What do I decide next?** [Hand over to run](#option-hand-over-to-run), [Hold and fix the dry run](#option-hold-and-fix-the-dry-run), [Hand over to run](#option-hand-over-to-run), [Rerun the dry run on a clean install](#option-rerun-the-dry-run-on-a-clean-install), [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release)

Or read it all in order: [every story](#all-the-stories), or [how to read the map](#how-to-read-the-map).

## Go-live

Go-live is the moment setup hands the process over to runtime. The builder accepts exactly what will run, and nothing runs until they have. If any of it changes afterwards, the acceptance no longer holds until the builder accepts again.

- **State:** Accepted by Dependency Owner on 2026-11-08T09:00:00.000Z.
- **The builder who answers for it:** Dependency Owner
- **A run starts:** A change to a guide's source files in its repository.
- **Results are at:** The checks of the change, as a comment titled "Made Easy release build" that holds the report.
- **Told when it stops or needs someone:** Dependency Owner
- **Shown ready by:** `check-ready` (The installed @x12i/made-easy version and registry integrity read back from the lockfile of the dry run, and what the scaffold check printed.)

## What the setup AI agent may do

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

## Where a person is needed

Every place a person is asked to do something, and why it cannot be the AI agent. The fewer there are, the better.

### Setup

- **Confirm the approved release** (step, Dependency Owner) — Only the Dependency Owner can say which release and integrity were approved.
- **Accept what will run** (step, Dependency Owner) — Only the builder may accept what will run without anyone watching.

## The decision

This book is for the person who sets the process up. The job it makes easy is **publishing a guide that people can decide from and an AI agent can follow, using Made Easy**, and it makes it easy by making it run on its own: whenever a guide changes, an AI agent checks it with the approved release of Made Easy, builds both guides in release mode and reports what it found, and nobody is asked to do anything while that happens. Before that can start, someone has to say which release is approved, prove once that the build works on exactly that release, and accept what will run. That someone is the [Dependency Owner](#person-dependency-owner), the builder, and that is you.

You own the decision at the end of setup: _is the release build ready to hand over?_ It is a real decision with a real cost. A build handed over too early runs for every change with a flaw nobody has seen, and a build held back too long leaves every guide waiting for a check that is not there yet.

Made Easy does not decide for you. It checks the bundle against a recipe, states every problem with its file and line, and refuses to produce a release while any blocking problem remains. What it leaves to you is what only you can know: which release of the tooling counts as approved, and what the AI agents are allowed to do with it.

Two facts must hold before you hand over. First, the dry run must have used exactly the approved release, because a different build of the tooling may apply different rules. Second, the dry run must have printed what the scaffold check is expected to print, so you know the release builds guides here and not only on paper.

**Decision** · Is the release build ready to hand over, to run without anyone setting it up again?
- **Job:** Make the release build of a guide ready to run on its own, on the approved Made Easy release.
- **Decision owner:** [Dependency Owner (human)](#person-dependency-owner)
- **Depends on:**
  - The approved @x12i/made-easy release and its registry integrity are written down once, here.
  - A dry run installs exactly that release and the scaffold check prints its expected lines on Node.js 22 or later.

**Options**

1. **[Hand over to run](#option-hand-over-to-run)** (accept) — decided by [Dependency Owner (human)](#person-dependency-owner). The go-live is accepted and every change to a guide gets a release build on its own, so a mistake now reaches every guide.
2. **[Hold and fix the dry run](#option-hold-and-fix-the-dry-run)** (rerun) — decided by [Dependency Owner (human)](#person-dependency-owner). Nothing runs on its own until the dry run passes again, which costs time but nothing else.

## How the setup works

Setup happens once. It has three stages. You confirm which Made Easy release is approved. A [Setup AI agent](#ai-agent-setup-ai-agent) then proves, with one dry run, that this exact release installs into an empty directory and builds a guide here. You read what the dry run found and accept what will run. In between, the Setup AI agent reads nothing of yours and writes only to a temporary directory, so no guide is touched by setup.

The journey below is drawn from the same job map, brief and checks the rest of this book uses, so it cannot disagree with them. It shows the whole process, setup and runtime, with the go-live between them: that moment is your acceptance, and nothing after it runs until you have given it. Each lane is one party and each step sits in the lane of whoever does it. The two steps in your lane are the only ones that need a person, and each says why.

**The journey**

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

1. [Dependency Owner](#person-dependency-owner) (builder): [Confirm the approved release](#step-1-confirm-the-approved-release) — State the exact approved Made Easy version and registry integrity from the approval record. Then it passes to [Setup AI agent](#ai-agent-setup-ai-agent).
2. [Setup AI agent](#ai-agent-setup-ai-agent) (AI agent; writes local files): [Dry run the build](#step-2-dry-run-the-build) — Install the exact pinned release into an empty directory, run the scaffold check once and read the version and integrity back from the lockfile. It touches: A new temporary directory; The public npm registry, read only. [Setup AI agent](#ai-agent-setup-ai-agent) [stops and asks](#pause-stop-on-wrong-copy) [Dependency Owner](#person-dependency-owner) when: The installed Made Easy version or integrity differs from the approved pin. [If it goes wrong](#failure-pin-not-ready): The pinned release does not install, or a different copy answers in its place (recovered by [Dependency Owner](#person-dependency-owner)). [If it goes wrong](#failure-wrong-output): The scaffold check prints something other than its five expected lines (recovered by [Dependency Owner](#person-dependency-owner)). Then it passes to [Dependency Owner](#person-dependency-owner).
3. [Dependency Owner](#person-dependency-owner) (builder): [Accept what will run](#step-3-accept-what-will-run) — Read the go-live, the runtime brief and the Runtime AI agent's guide, and accept them, or send them back. [If it goes wrong](#failure-stale-acceptance): Something the acceptance covers changed after you gave it (recovered by [Dependency Owner](#person-dependency-owner)).

It ends with: [A release build that has run once on the exact pin, and the builder's acceptance](#output-a-release-build-that-has-run-once-on-the-exact-pin-and-the-builders-acceptance).

[Dependency Owner](#person-dependency-owner) can stop the run at any time: The Dependency Owner tells the Setup AI agent to stop in the same conversation, or cancels the run in the tool that started it.

The step people skip is the dry run. A build that was never run can look right and still install the wrong copy, so setup does not end until the build has proven itself on the exact pin. The proof is read from the lockfile of a clean directory, not from the AI agent's word.

A **bundle** is a folder with a handful of known files. `guide.yaml` pins the recipe and theme and lists the chapters of every book. A guide with a setup and a runtime has four books, one for each reader: this one for you, one for the person who reads the outcome of each build, one for the Setup AI agent and one for the Runtime AI agent. Each holds only what its reader needs. Beside them sit `brief.yaml` for the assignment and authority of each phase and for the go-live, `checks.yaml` for the acceptance checks and worked results, `sources.yaml` for evidence and `assets.yaml` for images.

Structured parts of a chapter live in fenced `made-easy` blocks: decisions, job maps, human actions, pause rules, evidence comparisons and so on. Because they are typed, the validator can say exactly which field is missing and where, and every book renders the same facts the same way.

Validation runs in two modes. In **draft** mode placeholders and missing pieces are warnings, so you can work incrementally. In **release** mode the same findings are errors and the build refuses to produce publishable output, and an unaccepted go-live is one of them. The mode a build ran in is recorded in the manifest.

**Job map**
Inputs:
- Approved release

Stages:
1. [Human: Dependency Owner] [Confirm the approved release](#step-1-confirm-the-approved-release) — State the exact approved Made Easy version and registry integrity from the approval record.
2. [AI agent: Setup AI agent] [Dry run the build](#step-2-dry-run-the-build) {Writes local files: A new temporary directory; The public npm registry, read only} — Install the exact pinned release into an empty directory, run the scaffold check once and read the version and integrity back from the lockfile.
3. [Human: Dependency Owner] [Accept what will run](#step-3-accept-what-will-run) — Read the go-live, the runtime brief and the Runtime AI agent's guide, and accept them, or send them back.

Outputs:
- [A release build that has run once on the exact pin, and the builder's acceptance](#output-a-release-build-that-has-run-once-on-the-exact-pin-and-the-builders-acceptance)

Side effects:
- Creates and removes a temporary directory. No guide changes.

Failure points:
- The pinned release does not install, or a different copy answers in its place. [Story](#failure-pin-not-ready) _Read it as:_ The build cannot yet prove anything about the approved release. _Recovery:_ Fix the pin or the harness and run the dry run again; do not hand over. (by [Dependency Owner (human)](#person-dependency-owner))
- The scaffold check prints something other than its five expected lines. [Story](#failure-wrong-output) _Read it as:_ The approved release does not do here what it should, even though it is the right copy. _Recovery:_ Report the actual lines next to the expected ones and decide how to go on; the expected lines are never edited to match. (by [Dependency Owner (human)](#person-dependency-owner))
- Something the acceptance covers changed after you gave it. [Story](#failure-stale-acceptance) _Read it as:_ What will run is no longer what you accepted, so the acceptance no longer holds. _Recovery:_ Read what changed and accept again, or send it back. (by [Dependency Owner (human)](#person-dependency-owner))

How the AI agent could go wrong:
- The Setup AI agent reports the build ready after a run that never saw the pinned copy. [Story](#risk-vacuous-ready) _You would see it in:_ [check-ready](#check-ready) _Guard against it:_ The lockfile in the clean directory is an artifact you can open, and the check needs both the version and the integrity to equal the pin.

## Who does what

Four parties share this process, and keeping them apart is what makes the result trustworthy. You, the [Dependency Owner](#person-dependency-owner), are the builder: you confirm which release of the tooling is approved, decide what the AI agents may do and accept what will run. The Documentation Owner is the user: they read what each build produces and nothing in setup needs them. The [Setup AI agent](#ai-agent-setup-ai-agent) does the dry run and stops whenever a pause rule says a person must decide. The Runtime AI agent does the work later, on its own. The two columns below keep the people's part and the AI agent's part apart: nothing in one column is done by the other.

You have two steps of your own, and each is there because only you can take it. The first is small: give the exact approved version and integrity in writing, so the AI agent has something firm to compare against. The second is the one that matters: read what will run and accept it. Everything mechanical is delegated, and the pause rule below is the only moment the Setup AI agent must hand control back before it finishes.

**Who does what**

- [Dependency Owner (human)](#person-dependency-owner) — Sets the process up. Confirms which Made Easy release and registry integrity are approved, decides what the AI agents may do and accepts what will run.
- [Setup AI agent (AI agent)](#ai-agent-setup-ai-agent) — Proves the build with one dry run on the exact approved release. Never accepts anything and never changes what the runtime AI agent may do.

#### What you do and decide

**Your part of the job**

- Confirm the approved release — [Dependency Owner (human)](#person-dependency-owner)
  - What it involves: State the exact approved Made Easy version and registry integrity from the approval record.
- Accept what will run — [Dependency Owner (human)](#person-dependency-owner)
  - What it involves: Read the go-live, the runtime brief and the Runtime AI agent's guide, and accept them, or send them back.

**What you provide**

- Approved Made Easy version — [Dependency Owner (human)](#person-dependency-owner) _[Required]_
- Approved integrity — [Dependency Owner (human)](#person-dependency-owner) _[Required]_

**What you decide**

- Is the release build ready to hand over, to run without anyone setting it up again? — [Dependency Owner (human)](#person-dependency-owner)
  - Options: Hand over to run; Hold and fix the dry run
- What should happen next with this setup? — [Dependency Owner (human)](#person-dependency-owner)
  - Options: Hand over to run; Rerun the dry run on a clean install; Authorize a newer Made Easy release

**When the agent stops and asks you**

- The installed Made Easy version or integrity differs from the approved pin. — [Dependency Owner (human)](#person-dependency-owner)
  - It asks: Is the installed version the one that was approved, or has the approval record changed?
  - If you do not answer: Keep waiting and report the outcome as not proven. Do not report the build ready.
  - Meanwhile it may: Running the scaffold check, so what it prints can be reported as unproven.
  - It resumes when: The exact pin is installed into an empty directory.

**How you stop it**

- The Dependency Owner tells the Setup AI agent to stop in the same conversation, or cancels the run in the tool that started it. — [Dependency Owner (human)](#person-dependency-owner)
  - What the agent does when stopped: Stop at the next safe point, delete the temporary directory and report which step was reached.

**What you check**

- The installed @x12i/made-easy version and registry integrity read back from the lockfile of the dry run, and what the scaffold check printed. _[You can open the artifact]_
  - Passes when: Both the version and the integrity equal the approved pin, and the scaffold check prints its expected lines.

#### What the AI agent does and decides

**What the agent does**

- Dry run the build — [Setup AI agent (AI agent)](#ai-agent-setup-ai-agent) _[Writes local files]_
  - Touches: A new temporary directory; The public npm registry, read only
  - What it involves: Install the exact pinned release into an empty directory, run the scaffold check once and read the version and integrity back from the lockfile.

**What it may read**

- The dependency approval record and the public npm registry.

**What it may change**

- A temporary directory that is removed afterwards. Never a guide.

**What it may decide on its own**

- Where the temporary directory is created, as long as it is empty and has no global or hoisted copy of the package.
- How to word the outcome and the gaps, within what the evidence shows.

**What it must never do**

- Install any release other than the approved one, or accept an integrity that differs from the approved one.
- Edit the example's expected output to match what was printed.
- Change what the runtime AI agent may do.
- Stop and ask the Dependency Owner before doing anything this brief does not list. _[If something is not listed]_

**What it tells you afterwards**

- Outcome
  - Detail: Ready, or the reason the build is not proven, with the evidence for the acceptance check.
- Installed copy
  - Detail: The installed version and integrity read back from the lockfile.
- Gaps
  - Detail: Anything that could not be established, stated as a gap rather than guessed.
- The decisions it took on its own, and why _[Always]_
- The assumptions it made _[Always]_
- Where it deviated from its guide _[Always]_

**How the agent could go wrong, and how you would see it**

- The Setup AI agent reports the build ready after a run that never saw the pinned copy.
  - You would see it in: check-ready — The installed @x12i/made-easy version and registry integrity read back from the lockfile of the dry run, and what the scaffold check printed.
  - Guard against it: The lockfile in the clean directory is an artifact you can open, and the check needs both the version and the integrity to equal the pin.

**Human action** — [Dependency Owner (human)](#person-dependency-owner): Confirm in writing the approved Made Easy version and its registry integrity.

Provides: [Approved Made Easy version](#input-approved-made-easy-version); [Approved integrity](#input-approved-integrity)

1. Open the dependency approval record for @x12i/made-easy.
2. Copy the exact version and the sha512 integrity string into the reply.

**Human decision** — [Dependency Owner (human)](#person-dependency-owner): Accept what will run, or send it back.

**Delegated work** — [Setup AI agent (AI agent)](#ai-agent-setup-ai-agent): Install the pinned release, run the scaffold check once, compare version and integrity, and report back.

**Pause rule `stop-on-wrong-copy`** [Story](#pause-stop-on-wrong-copy)

- Pause when: The installed Made Easy version or integrity differs from the approved pin.
- Decision owner: [Dependency Owner (human)](#person-dependency-owner)
- The agent asks: Is the installed version the one that was approved, or has the approval record changed?
- If nobody answers: Keep waiting and report the outcome as not proven. Do not report the build ready.
- May continue: Running the scaffold check, so what it prints can be reported as unproven.
- Resume when: The exact pin is installed into an empty directory.

> **Exception: Stopping a run at once** If a run does something it should not, the Dependency Owner may stop it at once, without a new dry run and without a new acceptance. Stopping is always allowed. Widening what the Runtime AI agent may do is different, and it goes through acceptance again before it takes effect.

## Your AI agent

The [Setup AI agent](#ai-agent-setup-ai-agent) does the dry run of setup. It is a different agent from the one that does the work later, with its own guide and its own authority, and it can never widen what that other agent may do. It works from its own guide, written for it, so you do not need to read that guide to use this one. This chapter is the hand-over card: who the agent is, what you give it and what you get back.

Read the card to check three things before you hand the job over: what the agent may read and change, when it will stop and ask you, and what it has to hand back. If anything on it surprises you, change `brief.yaml` rather than telling the agent in conversation, because the brief is the one written record of what the agent is allowed to do.

**Your AI agent** — Setup AI agent

Proves the build with one dry run on the exact approved release. Never accepts anything and never changes what the runtime AI agent may do.

Its job: A release build that has run once on the exact approved Made Easy release, ready to be handed over.

**What you hand over**

- [Approved Made Easy version](#input-approved-made-easy-version)
- [Approved integrity](#input-approved-integrity)

**What it asks you before doing**

_Nothing needs your approval._

It also stops and asks you in 1 other situation.

**What comes back to you**

- Outcome
- Installed copy
- Gaps
- The decisions it took on its own, the assumptions it made, and where it deviated

The most serious thing it may do: writes local files.

What it may decide on its own, what it may change and what it must never do are set out in “Who does what”.

**What it can do, step by step**

1. [Step 2: Dry run the build](#step-2-dry-run-the-build) — Dry run the release build, version 1.0.0
   - **What it does to the world:** Writes local files
   - **It touches:** A new temporary directory; The public npm registry, read only
   - **It needs from you:** [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
   - **It stops and asks when:** The installed version or integrity differs from the approved one
   - **For the AI agent, optional:** [how it does this](../setup/agent-guide.md#ability-dry-run-the-release-build)

Setup AI agent works from its own guide, written for it: `../setup/agent-guide.md` (revision `810db3beb609`).

## Reviewing the evidence

Two outcomes of the dry run follow. In the first, the approved release installed into an empty directory and the scaffold check printed what it should. In the second, the scaffold check printed the same lines, yet a different copy of Made Easy produced them. Both are judged against the same acceptance check, and only the first is ready to hand over.

The second outcome is the one to study. Its output is right, so a reader who only compares the printed lines would accept it. The lockfile tells the truth: the clean directory has no entry for the pin, and the module that loaded came from a global install. That is why the readiness check reads the version and the integrity back, and why you can check it yourself instead of trusting the AI agent's word: open the lockfile and read two fields.

Treat a partial result with the same suspicion. A dry run that printed the lines but could not read the integrity back has not shown that the approved release ran.

#### Result: The dry run proved the build

**Verdict:** ✔ Usable

- [check-ready](#check-ready): ✔ Pass — The lockfile shows @x12i/made-easy 0.2.0 with the approved sha512 integrity, and node example.mjs printed its five expected lines.

#### Result: A dry run that only looked ready

**Verdict:** ✖ Invalid

- [check-ready](#check-ready): ✖ Fail — The module that loaded was an older @x12i/made-easy from a global install, and the lockfile of the clean directory has no entry for the pin.

- [ ] **[check-ready](#check-ready)** — The installed @x12i/made-easy version and registry integrity read back from the lockfile of the dry run, and what the scaffold check printed. [You can open the artifact] (pass when: Both the version and the integrity equal the approved pin, and the scaffold check prints its expected lines.)

## The next decision

With the dry run reviewed, the [Dependency Owner](#person-dependency-owner) chooses one of three next steps. A genuine pass supports handing over; a dry run that ran on the wrong copy supports another run on a clean install; and a newer release of Made Easy supports a new approval.

Each choice names who decides and the evidence behind it, so the decision can be read back later without asking anyone. Handing over is the only choice that reaches the guides, which is why it rests on the readiness check and an acceptance that still holds. Running the dry run again is cheap and safe, so when in doubt about the lockfile, run it again. Authorizing a newer release is a different kind of decision: it grants the AI agents new tooling, so it restarts the approval, the pin and the verification of the runnable example, and the go-live has to be accepted again before anything runs.

**Decision** · What should happen next with this setup?
- **Decision owner:** [Dependency Owner (human)](#person-dependency-owner)

**Options**

1. **[Hand over to run](#option-hand-over-to-run)** (accept) — decided by [Dependency Owner (human)](#person-dependency-owner). The go-live is accepted and the release build starts running for every change, so any remaining mistake reaches every guide. _Evidence: check:check-ready, result:result-ready_
2. **[Rerun the dry run on a clean install](#option-rerun-the-dry-run-on-a-clean-install)** (rerun) — decided by [Dependency Owner (human)](#person-dependency-owner). Costs one more dry run; nothing is handed over until it passes. _Evidence: check:check-ready, result:result-not-ready_
3. **[Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release)** (authorize) — decided by [Dependency Owner (human)](#person-dependency-owner). Starts a new approval, and the AI agent guides are pinned and verified again for that release before the go-live is accepted again. _Evidence: check:check-ready_

## All the stories

Every step, person, approval, pause, failure, risk, check and option has a short story. Each says what it is and links to the people, steps and evidence around it.

**Steps.** [Step 1: Confirm the approved release](#step-1-confirm-the-approved-release) · [Step 2: Dry run the build](#step-2-dry-run-the-build) · [Step 3: Accept what will run](#step-3-accept-what-will-run)

**People.** [Dependency Owner](#person-dependency-owner) · [Setup AI agent](#ai-agent-setup-ai-agent)

**Inputs.** [Approved Made Easy version](#input-approved-made-easy-version) · [Approved integrity](#input-approved-integrity)

**Outputs.** [A release build that has run once on the exact pin, and the builder's acceptance](#output-a-release-build-that-has-run-once-on-the-exact-pin-and-the-builders-acceptance)

**Pauses.** [Stop on wrong copy](#pause-stop-on-wrong-copy)

**Failures.** [Pin not ready](#failure-pin-not-ready) · [Wrong output](#failure-wrong-output) · [Stale acceptance](#failure-stale-acceptance)

**Risks.** [Vacuous ready](#risk-vacuous-ready)

**Mechanisms.** [A pinned release with its integrity](#mechanism-a-pinned-release-with-its-integrity) · [Acceptance of the go-live](#mechanism-acceptance-of-the-go-live) · [Setup and runtime apart](#mechanism-setup-and-runtime-apart)

**Checks.** [Ready](#check-ready)

**Options.** [Hand over to run](#option-hand-over-to-run) · [Hold and fix the dry run](#option-hold-and-fix-the-dry-run) · [Hand over to run](#option-hand-over-to-run) · [Rerun the dry run on a clean install](#option-rerun-the-dry-run-on-a-clean-install) · [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release)

### How to read the map

The map shows the whole job as a row of steps, in the order they happen. Every shape on it is a link: select one to read its story.

- **A step** is a box with its number. Its colour says who does it: a person, the AI agent or a system.
- **A person** on a step is the one who does it or decides it. Select the name to read what they are responsible for.
- **A pause** (the ? marker) is a place where the AI agent stops and asks a person before it goes on.
- **An approval** (the A marker) is something the AI agent may not do until a named person says yes.
- **A failure** (the ! marker) is a place the job can go wrong.
- **Start and Done** mark where the job begins and what it ends with.

A story says what the thing is, who is involved, what you supply, what could go wrong and how you would see it. It always ends with a way up (the chapter it belongs to), a way back to the map and a way back to the start.

[Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Step 1: Confirm the approved release

*Step 1 of 3*

State the exact approved Made Easy version and registry integrity from the approval record.

- **Why a person is needed:** Only the Dependency Owner can say which release and integrity were approved.
- **Done by:** [Dependency Owner](#person-dependency-owner)
- **You supply:** [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
- **Next:** [Step 2: Dry run the build](#step-2-dry-run-the-build)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Step 2: Dry run the build

*Step 2 of 3*

Install the exact pinned release into an empty directory, run the scaffold check once and read the version and integrity back from the lockfile.

- **What it does to the world:** Writes local files
- **It touches:** A new temporary directory; The public npm registry, read only
- **Its ability:** Dry run the release build, version 1.0.0
- **It needs from you:** [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
- **It stops and asks when:** The installed version or integrity differs from the approved one
- **For the AI agent, optional:** [how it does this](../setup/agent-guide.md#ability-dry-run-the-release-build)
- **Done by:** [Setup AI agent](#ai-agent-setup-ai-agent)
- **It stops and asks when:** [Stop on wrong copy](#pause-stop-on-wrong-copy)
- **If it goes wrong:** [Pin not ready](#failure-pin-not-ready), [Wrong output](#failure-wrong-output)
- **You can check it yourself:** [Ready](#check-ready)
- **Next:** [Step 3: Accept what will run](#step-3-accept-what-will-run)
- **Comes after:** [Step 1: Confirm the approved release](#step-1-confirm-the-approved-release)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Step 3: Accept what will run

*Step 3 of 3*

Read the go-live, the runtime brief and the Runtime AI agent's guide, and accept them, or send them back.

- **Why a person is needed:** Only the builder may accept what will run without anyone watching.
- **Done by:** [Dependency Owner](#person-dependency-owner)
- **If it goes wrong:** [Stale acceptance](#failure-stale-acceptance)
- **Ends with:** [A release build that has run once on the exact pin, and the builder's acceptance](#output-a-release-build-that-has-run-once-on-the-exact-pin-and-the-builders-acceptance)
- **Comes after:** [Step 2: Dry run the build](#step-2-dry-run-the-build)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Person: Dependency Owner

*Person*

Sets the process up. Confirms which Made Easy release and registry integrity are approved, decides what the AI agents may do and accepts what will run.

- **Kind:** Human
- **Does:** [Step 1: Confirm the approved release](#step-1-confirm-the-approved-release), [Step 3: Accept what will run](#step-3-accept-what-will-run)
- **Supplies:** [Approved Made Easy version](#input-approved-made-easy-version), [Approved integrity](#input-approved-integrity)
- **Decides when it stops:** [Stop on wrong copy](#pause-stop-on-wrong-copy)
- **Recovers:** [Pin not ready](#failure-pin-not-ready), [Wrong output](#failure-wrong-output), [Stale acceptance](#failure-stale-acceptance)
- **Decides:** [Hand over to run](#option-hand-over-to-run), [Hold and fix the dry run](#option-hold-and-fix-the-dry-run), [Hand over to run](#option-hand-over-to-run), [Rerun the dry run on a clean install](#option-rerun-the-dry-run-on-a-clean-install), [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release)
- **Reviews:** [A release build that has run once on the exact pin, and the builder's acceptance](#output-a-release-build-that-has-run-once-on-the-exact-pin-and-the-builders-acceptance)
- **Mechanisms to understand:** [A pinned release with its integrity](#mechanism-a-pinned-release-with-its-integrity), [Acceptance of the go-live](#mechanism-acceptance-of-the-go-live), [Setup and runtime apart](#mechanism-setup-and-runtime-apart)

Up: [Who does what](#who-does-what) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### AI agent: Setup AI agent

*AI agent*

Proves the build with one dry run on the exact approved release. Never accepts anything and never changes what the runtime AI agent may do.

- **Kind:** AI agent
- **Does:** [Step 2: Dry run the build](#step-2-dry-run-the-build)

Up: [Who does what](#who-does-what) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Input: Approved Made Easy version

*Input*

- **Needed at:** [Step 1: Confirm the approved release](#step-1-confirm-the-approved-release)
- **Example:** 0.2.0
- **Shown in the blank template as:** \<exact version>
- **Required:** Yes
- **Supplied by:** [Dependency Owner](#person-dependency-owner)

Up: [Who does what](#who-does-what) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Input: Approved integrity

*Input*

- **Needed at:** [Step 1: Confirm the approved release](#step-1-confirm-the-approved-release)
- **Example:** sha512-II7uBxQpQs++RGXmOtfw5w8ICnlc+15kkQGaIryx3qCCLGK25t4j0IruSm/r/Hdp+EVx97abqnHE9hPRVuMFOA==
- **Shown in the blank template as:** \<sha512-... integrity>
- **Required:** Yes
- **Supplied by:** [Dependency Owner](#person-dependency-owner)

Up: [Who does what](#who-does-what) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Output: A release build that has run once on the exact pin, and the builder's acceptance

*Output*

- **Comes from:** [Step 3: Accept what will run](#step-3-accept-what-will-run)
- **Reviewed by:** [Dependency Owner](#person-dependency-owner)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Pause: Stop on wrong copy

*Pause*

The installed Made Easy version or integrity differs from the approved pin.

- **Can stop and ask during:** [Step 2: Dry run the build](#step-2-dry-run-the-build)
- **The AI agent asks:** Is the installed version the one that was approved, or has the approval record changed?
- **Work that may continue meanwhile:** Running the scaffold check, so what it prints can be reported as unproven.
- **Resumes when:** The exact pin is installed into an empty directory.
- **If nobody answers:** Keep waiting and report the outcome as not proven. Do not report the build ready.
- **Decided by:** [Dependency Owner](#person-dependency-owner)

Up: [Who does what](#who-does-what) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Failure: Pin not ready

*Failure*

The pinned release does not install, or a different copy answers in its place.

The pinned release did not install, or a different copy answered in its place, so the dry run says nothing about the release you approved. Nothing is wrong with the guides; what failed is the proof. The [Setup AI agent](#ai-agent-setup-ai-agent) stops, shows the installed and the approved version and integrity side by side, and asks [you](#person-dependency-owner) whether the approval has changed. [Ready](#check-ready) is where it is caught.

- **Can fail during:** [Step 2: Dry run the build](#step-2-dry-run-the-build)
- **How to read it:** The build cannot yet prove anything about the approved release.
- **Recovery:** Fix the pin or the harness and run the dry run again; do not hand over.
- **Recovered by:** [Dependency Owner](#person-dependency-owner)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Failure: Wrong output

*Failure*

The scaffold check prints something other than its five expected lines.

The pin is right, but the scaffold check did not print its five expected lines. The right copy is installed and still does not do here what it should, and that is a separate fact from the proof of the copy. The [Setup AI agent](#ai-agent-setup-ai-agent) reports the actual lines next to the expected ones and waits: it never edits the expected lines to make them agree. [You](#person-dependency-owner) decide how to go on, with [Ready](#check-ready) in front of you.

- **Can fail during:** [Step 2: Dry run the build](#step-2-dry-run-the-build)
- **How to read it:** The approved release does not do here what it should, even though it is the right copy.
- **Recovery:** Report the actual lines next to the expected ones and decide how to go on; the expected lines are never edited to match.
- **Recovered by:** [Dependency Owner](#person-dependency-owner)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Failure: Stale acceptance

*Failure*

Something the acceptance covers changed after you gave it.

You accepted the go-live, and afterwards the go-live, the runtime brief, the Runtime AI agent's guide or one of its abilities changed. What will run is no longer what you accepted, so the acceptance no longer holds and a release build refuses to go on. Read what changed, then accept again or send it back. It is found at [the acceptance step](#step-3-accept-what-will-run).

- **Can fail during:** [Step 3: Accept what will run](#step-3-accept-what-will-run)
- **How to read it:** What will run is no longer what you accepted, so the acceptance no longer holds.
- **Recovery:** Read what changed and accept again, or send it back.
- **Recovered by:** [Dependency Owner](#person-dependency-owner)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Risk: Vacuous ready

*Risk*

The Setup AI agent reports the build ready after a run that never saw the pinned copy.

The risk is quiet: the [Setup AI agent](#ai-agent-setup-ai-agent) reports the build ready after a run that never saw the pinned copy, and nobody learns the proof was empty. It is closed by making the AI agent read the installed version and integrity back from the lockfile and compare them with the approval ([Ready](#check-ready)). Its own word is not the proof; the lockfile is.

- **Guard against it:** The lockfile in the clean directory is an artifact you can open, and the check needs both the version and the integrity to equal the pin.
- **You would see it in:** [Ready](#check-ready)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Mechanism: A pinned release with its integrity

*Mechanism*

The approved release is named by its exact version and its registry integrity, never by a range, and the AI agent reads both back from the lockfile of a clean directory.

The approved release is named by its exact version and its registry integrity, never by a range or by "latest". The AI agent installs into an empty directory and reads both back from the lockfile. A copy that only has the right name cannot pass, so what the dry run shows is about the release you approved.

- **How it works:** The approved release is named by its exact version and its registry integrity, never by a range, and the AI agent reads both back from the lockfile of a clean directory.
- **What it changes about the decision:** A copy that merely has the right name cannot pass, so what the dry run proves is about the release you approved.
- **Matters most to:** [Dependency Owner](#person-dependency-owner)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Mechanism: Acceptance of the go-live

*Mechanism*

Your acceptance is recorded with a digest of what will run, which is the go-live, the runtime brief, the Runtime AI agent's guide and its abilities.

When you accept, a digest of what will run is recorded with your name and the time: the go-live, the runtime brief, the Runtime AI agent's guide and its abilities. If any of them changes afterwards, the digest no longer matches and the acceptance is stale until you accept again. Only a builder can accept; nobody else can widen what the Runtime AI agent may do.

- **How it works:** Your acceptance is recorded with a digest of what will run, which is the go-live, the runtime brief, the Runtime AI agent's guide and its abilities. If any of them changes, the acceptance is stale.
- **What it changes about the decision:** Nothing changes what runs without you hearing of it, and you can always see whether the acceptance still holds.
- **Matters most to:** [Dependency Owner](#person-dependency-owner)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Mechanism: Setup and runtime apart

*Mechanism*

Setup and runtime are written, checked and built as separate books.

Setup and runtime are written, checked and built as separate books, one for each reader. The Runtime AI agent's books hold only what it needs while it runs, and nothing of yours leaks into them. What you decided here reaches the runtime only through the go-live you accept.

- **How it works:** Setup and runtime are written, checked and built as separate books. The Runtime AI agent's books hold only what it needs while it runs.
- **What it changes about the decision:** What you decided in setup does not leak into the runtime by accident, and the people who read the outcome see only what concerns them.
- **Matters most to:** [Dependency Owner](#person-dependency-owner)

Up: [How the setup works](#how-the-setup-works) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Check: Ready

*Check*

The installed @x12i/made-easy version and registry integrity read back from the lockfile of the dry run, and what the scaffold check printed.

- **Looks at:** [Step 2: Dry run the build](#step-2-dry-run-the-build)
- **Would expose:** [Vacuous ready](#risk-vacuous-ready)
- **Evidence for:** [Hand over to run](#option-hand-over-to-run), [Rerun the dry run on a clean install](#option-rerun-the-dry-run-on-a-clean-install), [Authorize a newer Made Easy release](#option-authorize-a-newer-made-easy-release)
- **Recorded in:** The dry run proved the build, A dry run that only looked ready
- **Where the evidence is:** package-lock.json in the clean directory the dry run used, and the standard output of node example.mjs there.
- **It passes when:** Both the version and the integrity equal the approved pin, and the scaffold check prints its expected lines.
- **If the evidence is missing:** Report the build as not ready and stop under stop-on-wrong-copy.
- **If the evidence contradicts it:** Report both values and stop under stop-on-wrong-copy.
- **Who establishes it:** You can open the artifact
- **Evidence you can open:** npm registry metadata for @x12i/made-easy (@x12i/made-easy@0.2.0), dist.integrity

Up: [Reviewing the evidence](#reviewing-the-evidence) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Option: Hand over to run

*Option*

The go-live is accepted and every change to a guide gets a release build on its own, so a mistake now reaches every guide.

Choosing this means the release build runs on its own for every change from now on. There is no second look after this point, so your acceptance is the last thing worth reading: it must cover exactly what will run ([Ready](#check-ready) is what shows the build is ready). Choose it when the dry run is clean and you have opened the lockfile yourself.

- **What kind of choice:** accept
- **Decided by:** [Dependency Owner](#person-dependency-owner)

Up: [The decision](#the-decision) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Option: Hold and fix the dry run

*Option*

Nothing runs on its own until the dry run passes again, which costs time but nothing else.

Nothing runs on its own while the dry run is fixed and run again. It costs time and nothing else, because nothing has reached a guide yet. The reason it did not pass is the work list ([Pin not ready](#failure-pin-not-ready)). When it is fixed, the dry run starts again from the first step.

- **What kind of choice:** rerun
- **Decided by:** [Dependency Owner](#person-dependency-owner)

Up: [The decision](#the-decision) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Option: Hand over to run

*Option*

The go-live is accepted and the release build starts running for every change, so any remaining mistake reaches every guide.

You accept the go-live. The release build starts running for every change, so any mistake that remains reaches every guide. You choose it on the strength of [Ready](#check-ready) and of a dry run that really used the pin, like The dry run proved the build. If what you are looking at resembles A dry run that only looked ready, choose [running it again](#option-rerun-the-dry-run-on-a-clean-install) instead.

- **What kind of choice:** accept
- **Evidence:** [Ready](#check-ready), The dry run proved the build
- **Decided by:** [Dependency Owner](#person-dependency-owner)

Up: [The next decision](#the-next-decision) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Option: Rerun the dry run on a clean install

*Option*

Costs one more dry run; nothing is handed over until it passes.

You ask for another dry run on a clean install of the pin. It costs one more run, and nothing is handed over until the lockfile confirms the approved release. Choose it when the evidence looks like A dry run that only looked ready: the lines are right, but another copy printed them.

- **What kind of choice:** rerun
- **Evidence:** [Ready](#check-ready), A dry run that only looked ready
- **Decided by:** [Dependency Owner](#person-dependency-owner)

Up: [The next decision](#the-next-decision) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

### Option: Authorize a newer Made Easy release

*Option*

Starts a new approval, and the AI agent guides are pinned and verified again for that release before the go-live is accepted again.

You approve a newer release of Made Easy. That starts a new approval: you confirm the new version and integrity, the AI agent guides are pinned and checked again for that release, and the go-live has to be accepted again. Choose it when the pin no longer matches what you want to be running ([Ready](#check-ready)).

- **What kind of choice:** authorize
- **Evidence:** [Ready](#check-ready)
- **Decided by:** [Dependency Owner](#person-dependency-owner)

Up: [The next decision](#the-next-decision) · [Back to the map](#how-the-setup-works) · [Start here](#start-here)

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
