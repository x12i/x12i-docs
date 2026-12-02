# Your job: Choose the API Hub entry point

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub), from Developer.

## What you do

1. **Run the package quickstart.** Import createSafeFetch from @x12i/api-hub/safe-fetch or choose the gateway or MCP package to run a service. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If the runtime cannot load a capability catalog, use the API Hub distribution with the matching capability definitions. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:56d1fd744cf5e09eedb47384bc2c6aa7d4bde4c210a9ed3a3632254243106283`.

- **quickstart-result** — passes when The subpath resolves and exports createSafeFetch. Select a listed capability from the service inventory before submitting request data. Evidence: Capture output with secrets removed.. Cite the artifact.
