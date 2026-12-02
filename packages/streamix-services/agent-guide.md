# Your job: Load Streamix project config and demo seed helpers

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/streamix-services), from Developer.

## What you do

1. **Run the package quickstart.** Import demoActivities and StreamixService from @x12i/streamix-services. Call demoActivities for the activity preset without connecting to MongoDB. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If imports fail, install @x12i/streamix-services from npm and keep Mongo connection calls out of the dry check. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:3b5b529ba6ba7994c32f7041cdc1b46c8cfcb7dfc719a46c851da79d21a4144a`.

- **quickstart-result** — passes when demoActivities returns an object with a non-empty activities array and StreamixService is a constructor or class function. Evidence: Capture output with secrets removed.. Cite the artifact.
