# Find a package and build a Made Easy guide

**The decision:** Does the observed result meet the check for this integration? _Owner: Developer._

## The journey

1. AI agent (AI agent): Run the package quickstart — Run x12i-sdk package @x12i/made-easy to inspect its catalog entry. Call validateGuide on a local bundle and build it with formats set to md. Writes local files. It touches: Approved fixture or disposable working directory. Then it passes to Developer.
2. Developer (human): Review the recorded result.

## Your moments

- **Developer: Review the recorded result.** Decides whether the example meets the needs of the intended integration.

## What AI agent may do

**May read**

- Package exports, published quickstart and approved fixture

**May change**

- Files in the disposable working directory used for this check

**Must ask first**

_Nothing._

**Must never**

- Use production credentials, change production systems, or send private inputs to a provider

**When the card is silent:** Read the source field on catalog results when the service is unavailable. Fix the earliest error in the guide diagnostic list before rebuilding. (ask Developer)

**Stopping it:** Developer can stop the run at any time: Stop the local command and keep the diagnostic output.

## How each result is checked

| Check | Passes when | Established by | What you can check yourself |
| --- | --- | --- | --- |
| quickstart-result | The package lookup names the requested package. The guide validation succeeds and the build emits Markdown for the human and the AI agent. | You can open the artifact | — |
