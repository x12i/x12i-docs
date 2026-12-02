# Your job: Connect a code agent to Made Easy tools

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/made-easy-mcp), from Developer.

## What you do

1. **Run the package quickstart.** Connect to the configured MCP server from a client and list its tools. Validate a disposable bundle with the tool shown in that list. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Check transport configuration and tenant authorization. Inspect the returned diagnostics before attempting a build. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:acb93c9a0d8753ac734594f9af02c49d85a99e8b12a78b5f8b6c74d09f888493`.

- **quickstart-result** — passes when The client discovers the guide tools and receives validation diagnostics for the requested bundle. Evidence: Capture output with secrets removed.. Cite the artifact.
