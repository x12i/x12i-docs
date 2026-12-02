# Your job: Decode an input and choose its storage lifetime

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-files), from Developer.

## What you do

1. **Run the package quickstart.** Pass the Base64 string aGk= to decodeBase64 and decode the returned bytes as UTF-8. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Confirm the declared encoding and size. Configure durable storage when objects must survive a process restart. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:814326095c4089dd0e1507631fcae09ed13c5f062b7c212d12c05e6c20f9b568`.

- **quickstart-result** — passes when The decoded content is hi. A fixture that exceeds the byte limit is rejected. Evidence: Capture output with secrets removed.. Cite the artifact.
