# Your job: Test a hosted model polling flow with scripted results

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-models), from Developer.

## What you do

1. **Run the package quickstart.** Use scriptedAdapter to supply a queued result followed by a success fixture, then verify the terminal output. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Record timeout or provider failure and check the configured polling budget and model identifier. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:b37483831322761ae46e14b7cb08cd5f9033cc6f10a45092ce6b6feb37218556`.

- **quickstart-result** — passes when The result reaches the scripted terminal state and reports the expected output. Evidence: Capture output with secrets removed.. Cite the artifact.
