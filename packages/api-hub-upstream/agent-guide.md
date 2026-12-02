# Your job: Check whether a proxy capability is enabled

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-upstream), from Developer.

## What you do

1. **Run the package quickstart.** Inspect the configured policy using a local test fixture and verify a disabled provider is reported as disconnected. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Resolve licensing, credentials, configured limits and runtime policy before enabling a provider. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:6b494e6efd1911bea9b6d54891567803346e1735051ab0464607a5577e46b786`.

- **quickstart-result** — passes when The disabled fixture cannot make an upstream request. A permitted fixture identifies its provider and policy. Evidence: Capture output with secrets removed.. Cite the artifact.
