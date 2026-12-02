# Your job: Validate and build a Made Easy guide from a terminal

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/made-easy-cli), from Developer.

## What you do

1. **Run the package quickstart.** Run made-easy validate ./guide --mode release --audience public. Run made-easy build ./guide --mode release --audience public --format md --out ./edition after validation passes. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Review the file and diagnostic code printed by validate. For the full authoring and recovery procedure, use the Made Easy handbook. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:8e58ea91f0adb181a5e1865a79c7f1cca9a5b6cb8cc2ce8a180ac08d61fe32c3`.

- **quickstart-result** — passes when Both commands exit successfully and the output directory includes the two editions. Evidence: Capture output with secrets removed.. Cite the artifact.
