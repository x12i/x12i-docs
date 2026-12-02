# Your job: Build a human guide and a matching AI agent guide

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/made-easy), from Developer.

## What you do

1. **Run the package quickstart.** Validate the guide in public release mode. Build with formats set to md, then open the two editions and compare the manifest revision with the source. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Resolve release diagnostics before building. For PDF output configure a supported browser and the optional renderer. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:6176c5824b3db10936c3742664420f16244f4ce86f16c6e9c1a4ecb6d6c6b506`.

- **quickstart-result** — passes when The guide passes release validation and the output contains both editions. Use the handbook for the full workflow. Evidence: Capture output with secrets removed.. Cite the artifact.
