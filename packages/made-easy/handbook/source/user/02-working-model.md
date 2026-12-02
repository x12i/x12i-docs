# How a run works {#working-model}

Four stages make up a run, and none of them is a person. When a guide changes, a Runtime AI agent installs exactly the approved release into an empty directory, validates the bundle in release mode, builds the guides and reports back. Every stage reads the bundle and writes only to a temporary or output directory, so the source is never changed by a build. What you do comes after: you read the report and decide.

The journey below is drawn from the same job map, brief and checks the rest of this book uses, so it cannot disagree with them. Each lane is one party and each step sits in the lane of whoever does it. A person is blue with a solid border, the AI agent is orange with a double border, and a system is gray with a dashed border. Colour is never the only cue: every party keeps its name, and the border and shape say the same thing in a black-and-white print or a screen reader.

```made-easy
id: journey-main
type: journey
props: {}
```

A **bundle** is a folder with a handful of known files. `guide.yaml` pins the recipe and theme and lists the chapters of every book. The book you are reading is the one for the person who reads each outcome: six Markdown chapters, the decision, how a run works, who does what, the AI agent, reviewing the evidence and the next decision, and the stories behind each link. The Runtime AI agent works from its own guide, written for it. Beside them sit `brief.yaml` for the assignment and authority, `checks.yaml` for the acceptance checks and two worked results, `sources.yaml` for evidence and `assets.yaml` for images.

The books split cleanly. This book tells you what comes out, what to verify and what to decide, and says in one short chapter who the AI agent is; it never teaches the agent how to do the work. The AI agent's guide is written to the agent in the second person and never asks it to decide anything a person owns. Neither is a copy of the other.

Structured parts of a chapter live in fenced `made-easy` blocks: decisions, job maps, pause rules, evidence comparisons and so on. Because they are typed, the validator can say exactly which field is missing and where, and every book renders the same facts the same way.

Validation runs in two modes. In **draft** mode placeholders and missing pieces are warnings, so work can go on incrementally. In **release** mode the same findings are errors and the build refuses to produce publishable output. The mode a build ran in is recorded in the manifest, which is how a reviewer can tell a draft from a release.

```made-easy
id: job-map-main
type: job-map
props:
  inputs:
    - id: bundle
      label: Guide bundle
      description: The folder of Markdown and YAML files, or a ZIP of it.
    - id: pin
      label: Approved release
      description: The exact Made Easy version and registry integrity the Dependency Owner approved when the process was set up.
  stages:
    - id: install
      label: Install
      actor: agent
      party: runtime-agent
      effect: local-write
      touches:
        - A new temporary directory
        - The public npm registry, read only
      description: Install the exact pinned release into an empty directory and read its version and integrity back from the lockfile.
    - id: validate
      label: Validate
      actor: agent
      party: runtime-agent
      effect: read
      touches:
        - The guide bundle
      description: Check the bundle in release mode and collect every located diagnostic.
    - id: build
      label: Build
      actor: agent
      party: runtime-agent
      effect: local-write
      touches:
        - A new, empty output directory
      description: Produce the human guide, the AI agent guide, the manifest and the ZIP in release mode.
    - id: report
      label: Report back
      actor: agent
      party: runtime-agent
      effect: read
      touches:
        - Nothing. It returns text only.
      description: Return the manifest facts and the diagnostics, with the evidence for each acceptance check.
  outputs:
    - id: artifacts
      label: The human guide and the AI agent guide (HTML, PDF or Markdown), the manifest and the ZIP
  sideEffects:
    - id: output-directory
      label: Writes only to a temporary directory and a new output directory, and leaves any existing output untouched on failure.
      reversible: true
  failurePoints:
    - id: wrong-copy
      stage: install
      description: The installed version or integrity differs from the approved pin.
      interpretation: The checks ran on a different copy of Made Easy, so they say nothing about the approved release.
      recovery: Reinstall the exact pin into an empty directory and start again.
      recoveryBy: runtime-agent
    - id: blocking-diagnostics
      stage: validate
      description: Release validation reports errors such as remaining placeholders or stale pins.
      interpretation: The guide is not ready. The report is the work list, not a failure of the tool.
      recovery: Fix each located problem and validate again.
      recoveryBy: documentation-owner
    - id: draft-mistaken-for-release
      stage: build
      description: The build ran in draft mode, so the output is private, watermarked and incomplete.
      interpretation: Nothing was published even though files exist. The manifest says so.
      recovery: Rebuild with release mode and a public audience.
      recoveryBy: runtime-agent
  agentRisks:
    - id: wrong-copy-unnoticed
      description: The AI agent builds with whichever Made Easy it finds first and reports success without reading back the installed version and integrity.
      exposedBy: check-pin
      mitigation: The lockfile in the clean directory is an artifact anyone can open, and the check needs both the version and the integrity to equal the pin.
    - id: draft-reported-as-release
      description: The AI agent reports a draft build as a release because every output file exists.
      exposedBy: check-release-build
      mitigation: The manifest in the output directory states the mode, visibility and completeness, and the check reads them from there rather than from the list of files.
  mechanisms:
    - id: two-guides-one-source
      name: Two guides from one source
      explanation: The human guide and the AI agent guide are both rendered from the same bundle, and the brief pins the exact AI agent guide entries by digest.
      decisionImpact: A stale pin blocks release, so the human guide never describes an AI agent guide that has since changed.
    - id: modes
      name: Draft and release modes
      explanation: The same checks run in both modes; only their severity changes.
      decisionImpact: A passing draft means the work can continue, while only a passing release means the guide can be published.
    - id: pure-markdown
      name: Pure Markdown guides
      explanation: Every build writes both guides as plain Markdown files, guide.md and agent-guide.md, with no front matter and no raw HTML, so an AI agent or any Markdown tool can read them. A build of only the Markdown guides (format md) is complete and needs no browser.
      decisionImpact: You can publish the Markdown guides on a machine with no browser, but then no PDF exists, so check the manifest for the formats that were built.
    - id: one-colour-system
      name: One colour system
      explanation: A person is blue, the AI agent is orange and a system is gray, in the web pages, the PDFs and the journey diagram, and each book is coloured for its reader. The name, the border style and the shape always say the same thing.
      decisionImpact: You can see who does a step at a glance, and still tell in grayscale. Judge by the name and the border, not the colour alone.
```
