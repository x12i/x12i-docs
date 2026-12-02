---
name: report-release-build
description: Return the manifest facts, every diagnostic and the installed copy, with the evidence for each acceptance check. Use at the end of the job, once the build has been read back from its manifest.
metadata:
  version: 1.0.0
  effect: read
  touches:
    - Nothing. It returns text only.
  stops:
    - An acceptance check cannot be established from the evidence
---

# Report the release build

## Use when

The approved release is installed, the bundle has been validated and the guides built, and you have written down what the lockfile and the manifest say. This is the last step that is yours: what you report is what the Documentation Owner reads, and nobody is there to ask you more.

## You need

Nothing beyond what the job gave you: the values you wrote down in the earlier steps.

## Do

1. For the pin check, report the installed version and integrity read back from the lockfile, next to the approved ones.
2. For the release build check, report the manifest's mode, visibility and completeness exactly as they are written.
3. List every diagnostic with its file and line, exactly as reported.
4. Say what you could not establish as a gap, rather than guessing it.
5. Always include the decisions you took on your own and why, the assumptions you made, where you deviated from this guide and each action you completed, with evidence a person can open.

## You are done when

Each acceptance check has a result and the evidence for it, and everything that could not be established is listed as a gap.

## If it goes wrong

If the evidence for a check is missing or contradicts what you expected, say so and report both values. Do not infer a release from the list of files, and do not report a pass over a gap.

## Stop and ask when

A check cannot be established from the evidence you have, and reporting it as a gap would hide something the Documentation Owner needs. Say what is missing in the report and stop; the Dependency Owner is told when a run stops.
