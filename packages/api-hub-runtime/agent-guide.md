# Your job: Invoke a capability through the shared runtime

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-runtime), from Developer.

## What you do

1. **Run the package quickstart.** List capabilities with the application runtime, select an available operation and call it with known fixture input. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Check the loaded catalog, service connectivity and input validation before retrying. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:6556bddaad1e895ebe1bebc332dd1a200c9e985c0b6e53b1a0e7e9315faed8ae`.

- **quickstart-result** — passes when The selected capability resolves and produces the expected structured result, or returns a stable error code. Evidence: Capture output with secrets removed.. Cite the artifact.
