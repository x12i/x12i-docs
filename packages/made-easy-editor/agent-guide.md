# Your job: Connect a React guide editor to a Made Easy server

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/made-easy-editor), from Developer.

## What you do

1. **Run the package quickstart.** Open a disposable guide in an application using the editor. Inspect the read response and test an authorized update against the guide revision. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Check the server base URL, tenant and token role. Reload the current revision if an edit conflicts. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:eb3d8b4e976360de1bec8050683a185329861c027b4579ff6842a09d2ed01ff8`.

- **quickstart-result** — passes when The editor shows the selected guide and the expected revision after the authorized update. Evidence: Capture output with secrets removed.. Cite the artifact.
