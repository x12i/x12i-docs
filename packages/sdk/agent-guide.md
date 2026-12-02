# Your job: Find a package and build a Made Easy guide

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/sdk), from Developer.

## What you do

1. **Run the package quickstart.** Run x12i-sdk package @x12i/made-easy to inspect its catalog entry. Call validateGuide on a local bundle and build it with formats set to md. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Read the source field on catalog results when the service is unavailable. Fix the earliest error in the guide diagnostic list before rebuilding. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:f5f3e3163e2841498430ceea1eb5f5bc38750e19e4e1c89ab35d4733c308c39d`.

- **quickstart-result** — passes when The package lookup names the requested package. The guide validation succeeds and the build emits Markdown for the human and the AI agent. Evidence: Capture output with secrets removed.. Cite the artifact.
