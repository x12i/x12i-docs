# Your job: Parse a safe audit fact draft

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/audit-contracts), from Developer.

## What you do

1. **Run the package quickstart.** Import SCHEMA_VERSION and parseFactDraft from @x12i/audit-contracts. Parse a disposable fact draft fixture. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If parsing fails, compare the fixture against factDraftSchema fields and remove unknown keys before retrying. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:d1f4508aa8c77dbe4d77872c47e93ba2d75ad01014e049fe5ce8f06a326ba20f`.

- **quickstart-result** — passes when parseFactDraft returns a draft whose schemaVersion equals SCHEMA_VERSION and type is docs.page.updated. Evidence: Capture output with secrets removed.. Cite the artifact.
