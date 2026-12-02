# Your job: Run an asynchronous job and check its result lifetime

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-jobs), from Developer.

## What you do

1. **Run the package quickstart.** Check JOB_TTL_MS and submit a deterministic fixture through the job runner in your application. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If a job expires or a process using the memory store restarts, record the lost lookup and follow the caller's retry rules. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:79f23f0ab7fd90a81fe17c7aa1c1a7da6cbfa49db075750f2fbf5f9e80e3be6d`.

- **quickstart-result** — passes when JOB_TTL_MS is 86400000. The fixture returns an ID and reaches its expected terminal state. Evidence: Capture output with secrets removed.. Cite the artifact.
