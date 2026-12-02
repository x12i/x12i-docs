# Your job: Connect a mailbox helper without production credentials

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/email-service), from Developer.

## What you do

1. **Run the package quickstart.** Import providerPresets from @x12i/email-service/mailbox and list the supported provider keys without opening a live mailbox. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If the mailbox subpath fails to resolve, install @x12i/email-service from npm and import @x12i/email-service/mailbox explicitly. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:96d472559c8761941326b75460dfe7de89a3365e1614402d01460917ee8ab113`.

- **quickstart-result** — passes when providerPresets exports at least one known provider key such as gmail or microsoft. Evidence: Capture output with secrets removed.. Cite the artifact.
