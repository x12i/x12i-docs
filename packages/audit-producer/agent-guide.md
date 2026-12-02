# Your job: Register a producer manifest and build a commit intent

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/audit-producer), from Developer.

## What you do

1. **Run the package quickstart.** Import createProducer from @x12i/audit-producer. Register a disposable docs producer and build one change intent. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If change throws, confirm the event type and version are listed on the producer manifest and retry with a fresh producer instance. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:1592f3e6bf522ee443204a6bdb59b692a42ddb748ef4ed82e22d3c2d93eea0fa`.

- **quickstart-result** — passes when producer.change returns an intent for docs.page.updated with category change. Evidence: Capture output with secrets removed.. Cite the artifact.
