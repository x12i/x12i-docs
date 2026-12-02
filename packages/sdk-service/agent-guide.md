# Your job: Read the public x12i package catalog

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/sdk-service), from Developer.

## What you do

1. **Run the package quickstart.** Open https://x12i-sdk.x12i.com/ and use x12i-sdk package @x12i/made-easy to obtain a machine-readable view. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Retry a transient service error or consult the package directly on npm. Signed reviews use the SDK enrollment flow. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:f438e2def758acd379ec20b692b9e85407797653529e92f387e93e38616a05b4`.

- **quickstart-result** — passes when The catalog or registry response identifies the requested package and its source. Treat an HTTP error or missing package as a failed lookup. Evidence: Capture output with secrets removed.. Cite the artifact.
