# Your job: Run Made Easy Studio and its API locally

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/made-easy-server), from Developer.

## What you do

1. **Run the package quickstart.** Run made-easy-server --help, then start it with an explicit local configuration. Request GET /healthz and open Studio. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Check startup output for port or storage errors. Keep the local test distinct from the configuration for a shared deployment. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:83097cda442b3152676df8898e7dbff844fdb971d816f5a1f8732e70ee750e63`.

- **quickstart-result** — passes when The local health request returns ok true and Studio loads at the bound address. Evidence: Capture output with secrets removed.. Cite the artifact.
