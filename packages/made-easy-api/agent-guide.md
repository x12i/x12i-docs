# Your job: Expose the Made Easy service over HTTP

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/made-easy-api), from Developer.

## What you do

1. **Run the package quickstart.** Start the documented local fixture with a scoped test token and fetch its OpenAPI document. Follow the spec for one read request. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Check the service initialization, HTTP status and authorization scope and record the structured error. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:20fc123c3e81eca3805916c705f1b0115f423d6d7464dbdf43e949bb0ed6c3d6`.

- **quickstart-result** — passes when The OpenAPI document loads and the configured token can carry out its approved read. Evidence: Capture output with secrets removed.. Cite the artifact.
