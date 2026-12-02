# Your job: Discover and call a Hub capability over MCP

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-mcp), from Developer.

## What you do

1. **Run the package quickstart.** Connect an MCP client and list tools. Call a documented tool with an approved fixture and verify the structured result. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Verify the runtime catalog and transport first. For a disconnected provider, record the error and check the configured service. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:779ef24c7aba4b48d734f702516a95efba465bfd58625af3d0f1f18aa5fc76c2`.

- **quickstart-result** — passes when The tool list contains the chosen capability and the structured output matches the expected schema. Evidence: Capture output with secrets removed.. Cite the artifact.
