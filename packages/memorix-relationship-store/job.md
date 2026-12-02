# Verify @x12i/memorix-relationship-store using the public usage sample

**The decision:** Does the observed result meet the check for this integration? _Owner: Developer._

## The journey

1. AI agent (AI agent): Run the package quickstart — Install @x12i/memorix-relationship-store, run its documented quickstart from the public usage repository, and capture the result without production credentials. Clone or open https://github.com/x12i-sdk/memorix-relationship-store. Follow README Run steps with npm install --ignore-scripts and npm start (or the documented example script). Writes local files. It touches: Approved fixture or disposable working directory; https://github.com/x12i-sdk/memorix-relationship-store. Then it passes to Developer.
2. Developer (human): Review the recorded result.

## Your moments

- **Developer: Review the recorded result.** Decides whether the example meets the needs of the intended integration.

## What AI agent may do

**May read**

- Package exports, published quickstart and approved fixture
- Public usage repository https://github.com/x12i-sdk/memorix-relationship-store
- npm package page https://www.npmjs.com/package/@x12i/memorix-relationship-store

**May change**

- Files in the disposable working directory used for this check

**Must ask first**

_Nothing._

**Must never**

- Use production credentials, change production systems, or send private inputs to a provider
- Clone or publish private product source; use only the public x12i-sdk usage repository

**When the card is silent:** Review the file and diagnostic code printed by the example. For the full authoring and recovery procedure, use the Made Easy handbook. (ask Developer)

**Stopping it:** Developer can stop the run at any time: Stop the local command and keep the diagnostic output.

## How each result is checked

| Check | Passes when | Established by | What you can check yourself |
| --- | --- | --- | --- |
| quickstart-result | The documented example command exits successfully and prints the expected assertion output. | You can open the artifact | — |
