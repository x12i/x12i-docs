# How the setup works {#working-model}

Setup happens once. It has three stages. You confirm which Made Easy release is approved. A Setup AI agent then proves, with one dry run, that this exact release installs into an empty directory and builds a guide here. You read what the dry run found and accept what will run. In between, the Setup AI agent reads nothing of yours and writes only to a temporary directory, so no guide is touched by setup.

The journey below is drawn from the same job map, brief and checks the rest of this book uses, so it cannot disagree with them. It shows the whole process, setup and runtime, with the go-live between them: that moment is your acceptance, and nothing after it runs until you have given it. Each lane is one party and each step sits in the lane of whoever does it. The two steps in your lane are the only ones that need a person, and each says why.

```made-easy
id: journey-main
type: journey
props: {}
```

The step people skip is the dry run. A build that was never run can look right and still install the wrong copy, so setup does not end until the build has proven itself on the exact pin. The proof is read from the lockfile of a clean directory, not from the AI agent's word.

A **bundle** is a folder with a handful of known files. `guide.yaml` pins the recipe and theme and lists the chapters of every book. A guide with a setup and a runtime has four books, one for each reader: this one for you, one for the person who reads the outcome of each build, one for the Setup AI agent and one for the Runtime AI agent. Each holds only what its reader needs. Beside them sit `brief.yaml` for the assignment and authority of each phase and for the go-live, `checks.yaml` for the acceptance checks and worked results, `sources.yaml` for evidence and `assets.yaml` for images.

Structured parts of a chapter live in fenced `made-easy` blocks: decisions, job maps, human actions, pause rules, evidence comparisons and so on. Because they are typed, the validator can say exactly which field is missing and where, and every book renders the same facts the same way.

Validation runs in two modes. In **draft** mode placeholders and missing pieces are warnings, so you can work incrementally. In **release** mode the same findings are errors and the build refuses to produce publishable output, and an unaccepted go-live is one of them. The mode a build ran in is recorded in the manifest.

```made-easy
id: job-map-main
type: job-map
props:
  inputs:
    - id: pin
      label: Approved release
      description: The exact Made Easy version and registry integrity the Dependency Owner approved.
  stages:
    - id: confirm
      label: Confirm the approved release
      actor: human
      party: dependency-owner
      description: State the exact approved Made Easy version and registry integrity from the approval record.
      reason: Only the Dependency Owner can say which release and integrity were approved.
    - id: dry-run
      label: Dry run the build
      actor: agent
      party: setup-agent
      effect: local-write
      touches:
        - A new temporary directory
        - The public npm registry, read only
      description: Install the exact pinned release into an empty directory, run the scaffold check once and read the version and integrity back from the lockfile.
    - id: accept
      label: Accept what will run
      actor: human
      party: dependency-owner
      description: Read the go-live, the runtime brief and the Runtime AI agent's guide, and accept them, or send them back.
      reason: Only the builder may accept what will run without anyone watching.
  outputs:
    - id: ready
      label: A release build that has run once on the exact pin, and the builder's acceptance
  sideEffects:
    - id: temp-directory
      label: Creates and removes a temporary directory. No guide changes.
      reversible: true
  failurePoints:
    - id: pin-not-ready
      stage: dry-run
      description: The pinned release does not install, or a different copy answers in its place.
      interpretation: The build cannot yet prove anything about the approved release.
      recovery: Fix the pin or the harness and run the dry run again; do not hand over.
      recoveryBy: dependency-owner
    - id: wrong-output
      stage: dry-run
      description: The scaffold check prints something other than its five expected lines.
      interpretation: The approved release does not do here what it should, even though it is the right copy.
      recovery: Report the actual lines next to the expected ones and decide how to go on; the expected lines are never edited to match.
      recoveryBy: dependency-owner
    - id: stale-acceptance
      stage: accept
      description: Something the acceptance covers changed after you gave it.
      interpretation: What will run is no longer what you accepted, so the acceptance no longer holds.
      recovery: Read what changed and accept again, or send it back.
      recoveryBy: dependency-owner
  agentRisks:
    - id: vacuous-ready
      description: The Setup AI agent reports the build ready after a run that never saw the pinned copy.
      exposedBy: check-ready
      mitigation: The lockfile in the clean directory is an artifact you can open, and the check needs both the version and the integrity to equal the pin.
  mechanisms:
    - id: pin-and-integrity
      name: A pinned release with its integrity
      explanation: The approved release is named by its exact version and its registry integrity, never by a range, and the AI agent reads both back from the lockfile of a clean directory.
      decisionImpact: A copy that merely has the right name cannot pass, so what the dry run proves is about the release you approved.
    - id: go-live-acceptance
      name: Acceptance of the go-live
      explanation: Your acceptance is recorded with a digest of what will run, which is the go-live, the runtime brief, the Runtime AI agent's guide and its abilities. If any of them changes, the acceptance is stale.
      decisionImpact: Nothing changes what runs without you hearing of it, and you can always see whether the acceptance still holds.
    - id: setup-and-runtime-apart
      name: Setup and runtime apart
      explanation: Setup and runtime are written, checked and built as separate books. The Runtime AI agent's books hold only what it needs while it runs.
      decisionImpact: What you decided in setup does not leak into the runtime by accident, and the people who read the outcome see only what concerns them.
```
