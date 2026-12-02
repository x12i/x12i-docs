# Your job: Manage guide revisions and releases through the service

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/made-easy-service), from Developer.

## What you do

1. **Run the package quickstart.** Create a guide and read back its revision with the public service interface. Pass that revision to a subsequent edit or build. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If the revision has moved, read the current version and resolve changes before retrying. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:bf78ab78164020cd93df04c315d1704b9b3ce04e9a3ff306dfcbf673d3a1a152`.

- **quickstart-result** — passes when The read returns the expected tenant and guide revision. The response identifies the result of the requested operation. Evidence: Capture output with secrets removed.. Cite the artifact.
