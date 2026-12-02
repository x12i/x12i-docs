# Your job: Reuse a result for its configured cache lifetime

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-cache), from Developer.

## What you do

1. **Run the package quickstart.** Use ttlSeconds('6h') for the six-hour tier, and verify equivalent inputs produce repeatable keys in the same namespace. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: On a cache miss, recompute the result and check the cache namespace and expiry. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:37e3d59806e13adff9f9eb5aea3ea85d8dd764b579d28d7d2b74c98ca4a3bf77`.

- **quickstart-result** — passes when ttlSeconds('6h') returns 21600. Changing the namespace changes the key. Evidence: Capture output with secrets removed.. Cite the artifact.
