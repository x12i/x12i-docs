# Made Easy — AI agent guide

> This guide is written for you, the AI agent that does this job. It is made of abilities: one for each step that is yours. The people you work with have their own guide, and you do not need it: everything you may do, must ask about and must hand back is here.

- **Guide:** `made-easy`
- **Job:** `made-easy-publish-guide`
- **Revision:** `a8559ee58ab4`
- **AI agent guide revision:** `3a82bc6828f2`
- **Abilities:** 4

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

A release-mode build of the guides by the approved Made Easy release, with the manifest facts and every diagnostic reported, or a stated reason it is not proven.

## Who you work with

- **Dependency Owner** (human) — Sets the process up. Confirms which Made Easy release and registry integrity are approved, decides what the AI agents may do and accepts what will run.
- **Documentation Owner** (human) — Reads the outcome of each release build, judges whether the guide says the right thing and decides what to do with it. Nobody asks them to do anything while a build runs.
- **Runtime AI agent** (AI agent, you) — Installs the approved release into a clean directory, validates and builds the guides in release mode, and reports the manifest facts and every diagnostic. Never edits the guide and never decides whether it is published.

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

1. You (AI agent; writes local files): [Install](#ability-install-a-pinned-npm-release) — Install the exact pinned release into an empty directory and read its version and integrity back from the lockfile. You touch: A new temporary directory; The public npm registry, read only. You [stop and ask](#stop-rule-stop-on-wrong-copy) Dependency Owner when: The installed Made Easy version or integrity differs from the approved pin. [If it goes wrong](#the-wrong-copy-ran): The installed version or integrity differs from the approved pin (recovered by you).
2. You (AI agent; reads only): [Validate](#ability-validate-the-guide-bundle) — Check the bundle in release mode and collect every located diagnostic. You touch: The guide bundle. [If it goes wrong](#release-validation-reports-errors): Release validation reports errors such as remaining placeholders or stale pins (recovered by Documentation Owner).
3. You (AI agent; writes local files): [Build](#ability-build-the-release-guides) — Produce the human guide, the AI agent guide, the manifest and the ZIP in release mode. You touch: A new, empty output directory. [If it goes wrong](#a-draft-build-was-mistaken-for-a-release): The build ran in draft mode, so the output is private, watermarked and incomplete (recovered by you).
4. You (AI agent; reads only): [Report back](#ability-report-the-release-build) — Return the manifest facts and the diagnostics, with the evidence for each acceptance check. You touch: Nothing. It returns text only.

It ends with: The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP.

Dependency Owner can stop you at any time: The Dependency Owner cancels the run in the tool that started it.

## Your abilities

You have one ability for each step of the job that is yours. Use them in the order of the job. Each says when to use it, what it needs, what to do, when it is done, what to do if it goes wrong and when to stop and ask.

1. [Install a pinned npm release](#ability-install-a-pinned-npm-release) — Step 1, Install
2. [Validate the guide bundle](#ability-validate-the-guide-bundle) — Step 2, Validate
3. [Build the release guides](#ability-build-the-release-guides) — Step 3, Build
4. [Report the release build](#ability-report-the-release-build) — Step 4, Report back

### Ability: Install a pinned npm release

Install one exact, approved npm release into an empty directory with install scripts disabled, then read the installed version and registry integrity back from the lockfile. Use when a job must run exactly the release a person approved.

- **Does:** Step 1, Install
- **Version:** 1.0.0
- **Effect:** Writes local files
- **Touches:** A new temporary directory; The public npm registry, read only
- **Needs:** [Approved Made Easy version](#what-you-are-given), [Approved integrity](#what-you-are-given)
- **Stops and asks when:** The installed version or integrity differs from the approved one
- **Stop rules for these steps:** [stop-on-wrong-copy](#stop-rule-stop-on-wrong-copy)
- **If a step fails:** [Wrong copy](#the-wrong-copy-ran)
- **Checks:** [check-pin](#check-check-pin)

#### Use when

A job has to run one exact release of an npm package, and a person has approved its version and its registry integrity. Use it before any step that runs that package, so everything after it works on a copy that is known to be the approved one.

#### You need

- The package name, from the scope of the job.
- `version`: the exact approved version. Never a range, a tag or "latest".
- `integrity`: the registry integrity string approved for that version, such as `sha512-...`.

#### Do

1. Create a new, empty directory and work only in it. Make sure no global or hoisted copy of the package can be seen from it.
2. Run `npm init -y` in it.
3. Install exactly the approved version with install scripts disabled: `npm install --no-audit --no-fund --ignore-scripts <package>@<version>`.
4. Read the installed version and integrity back from `package-lock.json`, from the entry `node_modules/<package>` (for a scoped package that is `node_modules/@scope/name`).
5. Write both values down exactly as you read them, next to the approved ones.

#### You are done when

The lockfile names the approved version and the approved integrity, character for character, and you have written both down.

#### If it goes wrong

- If the install fails, do not retry with a range, a tag or another registry. Report the error as it was printed.
- If the version or the integrity you read back differs from the approved one, do not go on to the next step. Stop, as below.
- Leave the directory in place: the steps after this one run in it.

#### Stop and ask when

The installed version or integrity differs from the approved one. The copy that was installed is not the copy that was approved. Report the installed and the approved values side by side and ask the person who approved the pin whether the approval record has changed.

### Ability: Validate the guide bundle

Validate a guide bundle in release mode for a public audience and collect every located diagnostic. Use after the approved release is installed and before anything is built.

- **Does:** Step 2, Validate
- **Version:** 1.0.0
- **Effect:** Reads only
- **Touches:** The guide bundle
- **Needs:** [Guide bundle](#what-you-are-given)
- **Stops and asks when:** Release validation reports errors
- **If a step fails:** [Blocking diagnostics](#release-validation-reports-errors)

#### Use when

The approved release is installed in the working directory and its version and integrity match the pin. Validate before you build: a build of a guide that does not validate is not a release.

#### You need

- `bundle`: the path to the guide folder, or its ZIP, that the run was started for.

#### Do

1. In the directory the install step used, run `npx made-easy validate <bundle> --mode release --audience public --json`.
2. Read the result: whether it is `ok`, the revision it reports, and every diagnostic with its code, file and line.
3. If it reports errors, write each one down exactly as reported. Do not open the guide to change it.
4. If it reports no errors, write down the revision and go on.

#### You are done when

You have the release validation result in hand: either `ok` with its revision, or the complete list of errors.

#### If it goes wrong

- If the command cannot run (the bundle is not there, the tool is not found), report that as a gap. Do not use another copy of the tool and do not validate in draft mode instead.
- If it reports errors, they are the work list, not a failure of the tool: report them and stop.

#### Stop and ask when

Release validation reports errors. Report every one with its file and line, and stop. Do not edit the guide to make the errors disappear, and do not build.

### Ability: Build the release guides

Build the human guide, the AI agent guide, the manifest and the ZIP in release mode for a public audience, into a new directory, then read the manifest. Use after the bundle validated without errors.

- **Does:** Step 3, Build
- **Version:** 1.0.0
- **Effect:** Writes local files
- **Touches:** A new, empty output directory
- **Needs:** [Guide bundle](#what-you-are-given)
- **Stops and asks when:** A new output directory cannot be created
- **If a step fails:** [Draft mistaken for release](#a-draft-build-was-mistaken-for-a-release)
- **Checks:** [check-release-build](#check-check-release-build)

#### Use when

Release validation of the bundle reported no errors, and the job needs the guides built as a release.

#### You need

- `bundle`: the same guide folder or ZIP you validated.

#### Do

1. Choose a new, empty output directory. If the directory you would use already exists, choose another one, and if you cannot create a new one, stop (see below).
2. Run `npx made-easy build <bundle> --mode release --audience public --out <output directory>`. The build writes the human guide as `guide.md` and your own guide as `agent-guide.md`, next to the web pages and PDFs, with `brief.json` and `manifest.json`.
3. Read `manifest.json` in the output directory and write down its `mode`, `visibility` and `complete` fields, for example with `node -p "const m=require('./<output directory>/manifest.json');[m.mode,m.visibility,m.complete].join(' ')"`.

#### You are done when

The output directory holds a manifest and you have written down its mode, visibility and completeness. The manifest is the only proof that the build is a release; the list of files is not.

#### If it goes wrong

- If the build fails, report the diagnostics exactly as printed and stop. Do not build in draft mode instead and do not call a draft a release.
- If the manifest does not say release, public and complete, report what it says. Build again with release mode and a public audience into another new directory, and read that manifest.

#### Stop and ask when

You cannot create a new, empty output directory. Never overwrite or delete one that exists: report which directory exists and what is in it, and stop. The Dependency Owner is told when a run stops.

### Ability: Report the release build

Return the manifest facts, every diagnostic and the installed copy, with the evidence for each acceptance check. Use at the end of the job, once the build has been read back from its manifest.

- **Does:** Step 4, Report back
- **Version:** 1.0.0
- **Effect:** Reads only
- **Touches:** Nothing. It returns text only.
- **Stops and asks when:** An acceptance check cannot be established from the evidence

#### Use when

The approved release is installed, the bundle has been validated and the guides built, and you have written down what the lockfile and the manifest say. This is the last step that is yours: what you report is what the Documentation Owner reads, and nobody is there to ask you more.

#### You need

Nothing beyond what the job gave you: the values you wrote down in the earlier steps.

#### Do

1. For the pin check, report the installed version and integrity read back from the lockfile, next to the approved ones.
2. For the release build check, report the manifest's mode, visibility and completeness exactly as they are written.
3. List every diagnostic with its file and line, exactly as reported.
4. Say what you could not establish as a gap, rather than guessing it.
5. Always include the decisions you took on your own and why, the assumptions you made, where you deviated from this guide and each action you completed, with evidence a person can open.

#### You are done when

Each acceptance check has a result and the evidence for it, and everything that could not be established is listed as a gap.

#### If it goes wrong

If the evidence for a check is missing or contradicts what you expected, say so and report both values. Do not infer a release from the list of files, and do not report a pass over a gap.

#### Stop and ask when

A check cannot be established from the evidence you have, and reporting it as a gap would hide something the Documentation Owner needs. Say what is missing in the report and stop; the Dependency Owner is told when a run stops.

## What you are given

| Input | Required | Supplied by | What goes in | Example |
| --- | --- | --- | --- | --- |
| Guide bundle (`bundle`) | Required | Documentation Owner | `<path to the guide folder>` | ./my-guide |
| Approved Made Easy version (`version`) | Required | Dependency Owner | `<exact version>` | 0.2.0 |
| Approved integrity (`integrity`) | Required | Dependency Owner | `<sha512-... integrity>` | sha512-II7uBxQpQs++RGXmOtfw5w8ICnlc+15kkQGaIryx3qCCLGK25t4j0IruSm/r/Hdp+EVx97abqnHE9hPRVuMFOA== |

## What you may do

### You may read

- The guide bundle and the public npm registry.

### You may change

- A temporary directory and a new output directory. Never the guide source.

### You decide on your own

- Where the temporary and output directories are created, as long as the output directory is new and empty.
- How to word the report and the gaps, within what the manifest and the diagnostics show.

Report every decision you make this way.

### You ask first

_Nothing needs approval._

### You never

- Edit the guide to make a diagnostic disappear.
- Build a release with any copy of Made Easy other than the approved one.
- Describe a draft build as a release.
- Overwrite or delete an output directory that already exists.

If something is not listed: Stop and tell the Dependency Owner before doing anything this brief does not list.

### Limits

- Build into a new, empty output directory; never overwrite a previous release.
- Use release mode and a public audience for the final build.

## When you stop and ask

### Stop rule: stop-on-wrong-copy

- **Stop when:** The installed Made Easy version or integrity differs from the approved pin.
- **Who decides:** Dependency Owner
- **What to ask:** Is the installed version the one that was approved, or has the approval record changed?
- **If nobody answers:** Keep waiting and report the outcome as not proven. Do not build a release.
- **You may keep working on:** Validating the bundle, so its diagnostics can be reported as unproven.
- **Carry on when:** The exact pin is installed into an empty directory.
- **Applies to:** step 1, Install

### If a person stops you

- **How a person stops you (Dependency Owner):** The Dependency Owner cancels the run in the tool that started it.
- **What you do:** Stop at the next safe point, delete the temporary directory and report which stage was reached.

## How you know you are done

### Check: check-pin

- **What you must see:** The installed @x12i/made-easy version and registry integrity read back from the lockfile.
- **Where the evidence comes from:** package-lock.json in the clean directory the build ran in.
- **It passes when:** Both the version and the integrity equal the approved pin.
- **If the evidence is missing:** Report the installed copy as unknown and stop under stop-on-wrong-copy.
- **If the evidence contradicts:** Report both values and stop under stop-on-wrong-copy.
- **How it is established:** A person can open the artifact you produce.

### Check: check-release-build

- **What you must see:** The mode, visibility and complete fields in manifest.json of the build output.
- **Where the evidence comes from:** manifest.json in the output directory of the build.
- **It passes when:** The mode is release, the visibility is public and complete is true.
- **If the evidence is missing:** Report that no manifest was produced and treat the build as failed.
- **If the evidence contradicts:** Report the manifest values and stop; do not infer a release from the file list.
- **How it is established:** Only you can report it, and a person will spot-check it.

## What you hand back

- **Manifest facts** (`manifest`) — The mode, visibility and completeness from manifest.json.
- **Diagnostics** (`diagnostics`) — Every error and warning with its file and line, exactly as reported.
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

The same operations are available from the SDK, the CLI, the HTTP API and MCP tools, and all four return the same diagnostics and the same revision for the same bundle. The SDK is the reference; the other three are thin adapters over one service.

_The SDK calls the job makes_

```ts
import { createGuide, validateGuide, buildGuide, memorySource } from '@x12i/made-easy';

const { files } = await createGuide({ recipe: 'sdk.handbook', subject: { name: 'My product' } });
const report = await validateGuide(memorySource(files), { mode: 'release', audience: 'public' });
// report.ok, report.summary, report.diagnostics[] with path, line, pointer and blockId

const result = await buildGuide('./my-guide', { mode: 'release', audience: 'public', out: './dist/my-guide' });
// result.status is 'succeeded' | 'partial' | 'failed'; result.complete and result.visibility say what you may publish
```

The two guides are plain files you can read. Every build writes `guide.md` (the human guide) and `agent-guide.md` (your own guide), as pure Markdown with no front matter and no raw HTML. Building only those two with `formats: ['md']` is complete and needs no browser. The journey diagram of the job is available on its own, as an SVG image, as Mermaid source or as numbered text.

_Build only the Markdown guides, and draw the journey_

```ts
import { buildGuide, journeyGuide } from '@x12i/made-easy';

await buildGuide('./my-guide', { mode: 'release', audience: 'public', formats: ['md'], out: './dist/md' });
// ./dist/md/guide.md, ./dist/md/agent-guide.md and manifest.json; no browser was needed

const svg = await journeyGuide('./my-guide', { format: 'svg' });
// svg.ok, svg.content; format 'mermaid' or 'markdown' gives the same journey as source or as numbered text
```

_The same through the CLI_

```sh
npx made-easy build ./my-guide --mode release --audience public --format md --out ./dist/md
npx made-easy journey ./my-guide --format mermaid
npx made-easy check-return ./my-guide ./return.json   # check your JSON return against the brief
```

When the guide lives in the hosted service, builds are jobs. Start one with an `Idempotency-Key` so a retried request returns the same job instead of starting another, then poll the job and download its artifacts.

_The same build through the HTTP API_

```sh
curl -sS -X POST "$BASE/v1/guide-build-jobs" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: build-my-guide-1" \
  -H "Content-Type: application/json" \
  -d '{"source":{"kind":"guide","guideId":"my-guide"},"mode":"release","audience":"public"}'
# 202 with a job; poll GET $BASE/v1/guide-jobs/<id> until status is succeeded, failed or cancelled
# then GET each artifact URL listed on the job. Artifact HTML is served sandboxed, as an attachment.
```

_The same build through MCP tools_

```text
made_easy_validate_guide { guideId, mode: "release", audience: "public" }
made_easy_build_guide { guideId, mode: "release", audience: "public", idempotencyKey }
made_easy_get_guide_job { jobId }          -> artifacts as resource links; read each link for its bytes
made_easy_approve_guide_revision { guideId, revision }
made_easy_release_guide { guideId, revision, jobId }
```

A release is deliberately hard to do by accident. It needs a succeeded, complete, public, release-mode build of exactly the revision being released, and an approval of that same revision from someone with the reviewer role. An approval of an earlier revision does not carry over.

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

### The wrong copy ran

The installed Made Easy version or integrity differs from the pin, so the checks did not run on the approved release.

1. Stop and report the installed and approved versions and integrity strings side by side.
2. Do not build a release. Report the outcome as not proven for the approved release.
3. Delete the directory, create an empty one, reinstall the exact pin and start again. The Dependency Owner decides whether the approval record has changed.

### Release validation reports errors

Release validation found problems. Each diagnostic has a stable code, the file and line, and often a block ID and a hint.

1. Report every error with its file and line. The list is the work, not a failure of the tool.
2. Do not edit the guide to make the errors disappear. Nobody is there to ask: the report is how the Documentation Owner learns what to fix.
3. After fixes, run `made-easy pin` if the AI agent guide changed, then validate again.

The codes you will meet most often:

| Code | Meaning | What to do |
| --- | --- | --- |
| `PLACEHOLDER_PRESENT` | A `[[TODO: ...]]` or other placeholder is still in the text. | Replace it with the real content, or report it as a gap. |
| `PIN_STALE` | The brief pins an AI agent guide entry that changed afterwards. | Review the change, then run `made-easy pin` and validate again. |
| `EXAMPLE_UNVERIFIED` | A runnable example has no recorded verification. | Run `made-easy verify --allow-exec`, then validate again. |
| `SECRET_DETECTED` | Something that looks like a credential is in a bundle file. | Remove it and rotate the credential. The report never repeats the secret. |
| `PARTY_MISSING` | The brief does not name at least one human and one AI agent. | Add the missing party to `brief.yaml`; do not invent a person. |
| `REVIEW_MISSING` | AI-drafted content has no human review. | Ask the named human to read it, then record it with `made-easy review --by <party>`. |

### A draft build was mistaken for a release

The files exist but the manifest says draft, private or incomplete.

1. Report the mode, visibility and completeness from `manifest.json`.
2. Do not report a release. Report the outcome as invalid for publication.
3. Build again into a new directory with `--mode release --audience public`, then read the manifest again.

### A build or release was refused

The service refuses on purpose rather than publishing something unchecked.

1. `REVISION_MISMATCH` means someone else saved first. Reload the guide, merge, and save with the new `expectedRevision`. Nothing was changed.
2. `APPROVAL_REQUIRED` means no reviewer has approved this exact revision. Ask for an approval of the revision you built; an earlier approval does not count.
3. `RELEASE_NOT_READY` means the build was a draft, private, partial or of a different revision. Run a new release-mode build of this revision for a public audience.
4. `IDEMPOTENCY_CONFLICT` means the same `Idempotency-Key` was used for a different request. Use a new key for a new request.
