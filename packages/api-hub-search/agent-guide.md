# Your job: Run a bounded search with an approved query

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-search), from Developer.

## What you do

1. **Run the package quickstart.** Run a fixture through mapSerperNews or a configured test transport. Request a small result limit. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Check credentials, query parameters and timeout if the provider call fails. Preserve the provider error when reporting the failure. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:17fc235bf7e81eb09576f7551483e9ab7335f8db08503ba7878f0300ae2ccc7a`.

- **quickstart-result** — passes when Results respect the requested limit and contain the expected fixture titles and URLs. Evidence: Capture output with secrets removed.. Cite the artifact.
