# Your job: Validate an LLM response against the application schema

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-llm), from Developer.

## What you do

1. **Run the package quickstart.** Use extractJson on a harmless provider response fixture. Validate the returned value against the same schema as the application. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Record the validation error and review the prompt and fixture. Use a configured provider only with approved data. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:12a9ffb4a8086be465f862409e2cc4762c608c4aecc5017efec82e3151118458`.

- **quickstart-result** — passes when The response satisfies the schema. Malformed or mismatched output fails validation. Evidence: Capture output with secrets removed.. Cite the artifact.
