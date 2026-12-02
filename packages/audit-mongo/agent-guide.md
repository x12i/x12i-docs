# Your job: Confirm the Mongo audit ledger factory export

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/audit-mongo), from Developer.

## What you do

1. **Run the package quickstart.** Import createMongoLedger and migrate from @x12i/audit-mongo and confirm both exports are functions without opening a database. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If the import fails, install @x12i/audit-mongo from npm and avoid calling createMongoLedger until a disposable Mongo database is available. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:301af809f50efd18b46cd5ff12e52e51cb327f3c26f486478a0c980bfbf648f2`.

- **quickstart-result** — passes when typeof createMongoLedger and typeof migrate are both function. Evidence: Capture output with secrets removed.. Cite the artifact.
