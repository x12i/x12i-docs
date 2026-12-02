# Your job: Build an in-memory audit fixture

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/audit-testing), from Developer.

## What you do

1. **Run the package quickstart.** Import openAccess, createFakePolicy, and sampleDraft from @x12i/audit-testing and build a disposable fixture without network I/O. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If sampleDraft validation fails, pass fewer overrides and keep schemaVersion defaults from the helper. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:d60f30c4eb07f7ea22067bdb5ca8dbf34b34667ddf3beb84958a6c3e5d4f568c`.

- **quickstart-result** — passes when sampleDraft returns a draft and createFakePolicy returns an object with an authorizeActivity function. Evidence: Capture output with secrets removed.. Cite the artifact.
