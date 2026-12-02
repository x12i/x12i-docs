# Your job: Validate and normalize a domain before looking up records

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-dns), from Developer.

## What you do

1. **Run the package quickstart.** Call normalizeDomain('example.org') and confirm the expected domain. Use fakeDnsBackend in tests that require record answers. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Treat an empty answer and a resolver failure as different outcomes. Confirm the query type and domain. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:0f88bdaf0072059035ba1bb4d7a9227965f99f77ddd25d3cdd840db1af320d29`.

- **quickstart-result** — passes when The input normalizes to example.org and tests receive the fixture records. Evidence: Capture output with secrets removed.. Cite the artifact.
