# Your job: Check the REST gateway and discover available operations

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-gateway), from Developer.

## What you do

1. **Run the package quickstart.** Request GET /healthz followed by GET /openapi.json on the configured gateway. Choose a listed operation and test it with a harmless fixture. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If the capability is unavailable, use the response code and details to check its input, service connection and catalog status. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:10e2f011d8f351b8801d12ca115911113992d915b39df481a632d86dd48d39f6`.

- **quickstart-result** — passes when Health returns ok true and the OpenAPI document identifies the expected operation. Evidence: Capture output with secrets removed.. Cite the artifact.
