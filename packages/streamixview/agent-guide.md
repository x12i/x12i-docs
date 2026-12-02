# Your job: Render a synthetic activity list without a service connection

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/streamixview), from Developer.

## What you do

1. **Run the package quickstart.** Import displayTitle and previewText from @x12i/streamixview and format a disposable activity title and preview without mounting React. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If the import fails, install @x12i/streamixview and its React peers, then retry the formatter-only check. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:713cf0277a08d00885a0999aae1e8b50b1fb872d9787c6c8aaaf7d984338bc91`.

- **quickstart-result** — passes when displayTitle returns Hello and previewText returns a non-empty string for the fixture body. Evidence: Capture output with secrets removed.. Cite the artifact.
