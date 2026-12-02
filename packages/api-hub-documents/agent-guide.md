# Your job: Convert an approved document to Markdown

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/api-hub-documents), from Developer.

## What you do

1. **Run the package quickstart.** Check DOCUMENT_FORMATS against the input format. Convert a small fixture and inspect its Markdown before connecting a larger source. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: Reduce the document size or use an accepted format if conversion fails. Inspect scanned PDFs separately when text extraction is empty. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:8161f3e23bd84acdf4fef7934e0aef8d27668bbd8e35a50dae9d4461006373a4`.

- **quickstart-result** — passes when The result contains the fixture's expected text and stays within the file and page limits. Evidence: Capture output with secrets removed.. Cite the artifact.
