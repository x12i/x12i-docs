# Your job: Read the shared capability contract and error model

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-core), from Developer.

## What you do

1. **Run the package quickstart.** Import HTTP_STATUS and ERROR_CODES to map a contract error to its HTTP status. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Use the error code to decide whether to correct input, wait and retry, or select another capability. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:18a04487faa5eaf3d5b0921e04341dcfdcdf878ba40d1499a11145ddbaf39812`.

- **quickstart-result** — passes when HTTP_STATUS.invalid_input is 400. The client can read the stable error code without parsing prose. Evidence: Capture output with secrets removed.. Cite the artifact.
