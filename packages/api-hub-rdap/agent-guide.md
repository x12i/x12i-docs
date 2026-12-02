# Your job: Look up a domain through the RDAP client

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-rdap), from Developer.

## What you do

1. **Run the package quickstart.** Run a fixture for a registered domain and a fixture for an absent registration using the application's transport. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Check the domain normalization and transport response before interpreting an upstream error as an absent registration. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:1c99bc9bb6d8601f7da30aed9d625e6886f40fbd3eef3472d9f8ebb00acfd71b`.

- **quickstart-result** — passes when The result distinguishes the known registration from the absent domain fixture. Evidence: Capture output with secrets removed.. Cite the artifact.
