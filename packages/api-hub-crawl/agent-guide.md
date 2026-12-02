# Your job: Extract a bounded set of pages from an approved site

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-crawl), from Developer.

## What you do

1. **Run the package quickstart.** Use a controlled fixture site and confirm the returned pages remain within the requested bounds. Start by checking the exported CRAWL_LIMITS. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Record partial coverage and check the start address, limits and site rules before changing settings. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:6c55fd1ea2c1adafb58c0f6f67182213459840c0225bb56219b1e4ecdcfda1cb`.

- **quickstart-result** — passes when The result contains only the expected fixture pages and respects the page and depth limits. Evidence: Capture output with secrets removed.. Cite the artifact.
