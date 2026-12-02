# Your job: Ingest a fact into an in-memory audit ledger

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/audit-service), from Developer.

## What you do

1. **Run the package quickstart.** Import createMemoryLedger and ingestFact from @x12i/audit-service with sampleDraft from @x12i/audit-testing. Ingest one disposable fact. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If ingest fails validation, call sampleDraft() with no overrides and confirm SCHEMA_VERSION matches the published contracts package. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:73280b010d4159411a12ad3607287770d807276f814ec949d34f586a1bf33f32`.

- **quickstart-result** — passes when ingestFact completes and returns an outcome status such as inserted for the sample draft. Evidence: Capture output with secrets removed.. Cite the artifact.
