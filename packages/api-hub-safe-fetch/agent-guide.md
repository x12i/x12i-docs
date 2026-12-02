# Your job: Fetch a public resource through the bounded HTTP client

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-safe-fetch), from Developer.

## What you do

1. **Run the package quickstart.** Use a controlled response fixture, set a small body limit and verify the client returns the approved content. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Record the typed error and review the target, timeout and size limits before retrying. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:0ff4601d7e4bb070b754b58c07d4cc5b0a8ca00ced2d199095a21301cb0adf37`.

- **quickstart-result** — passes when A response within the limit is accepted and an oversized fixture is rejected. Evidence: Capture output with secrets removed.. Cite the artifact.
