# Your job: Classify activity direction for a scope

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/streamix-core), from Developer.

## What you do

1. **Run the package quickstart.** Import directionOf and databaseName from @x12i/streamix-core. Compute direction for a synthetic activity and a database name for an org scope. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If direction is null, confirm the activity includes actor.id and the personal scope includes senderId. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:087995536878ed6812a625d385679aaa311e5cdea28af0899ca7e62711df5409`.

- **quickstart-result** — passes when directionOf returns outgoing when the actor matches the personal sender. databaseName includes the org id. Evidence: Capture output with secrets removed.. Cite the artifact.
