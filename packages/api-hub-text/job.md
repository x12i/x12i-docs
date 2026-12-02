# Extract identifiers or terms from approved text

**The decision:** Does the observed result meet the check for this integration? _Owner: Developer._

## The journey

1. AI agent (AI agent): Run the package quickstart — Call findIdentifiers on a synthetic sentence containing someone@example.org and request the email kind. Writes local files. It touches: Approved fixture or disposable working directory. Then it passes to Developer.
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

**When the card is silent:** Check identifier kind, text limit and maximum mentions if a fixture unexpectedly returns no matching item. (ask Developer)

**Stopping it:** Developer can stop the run at any time: Stop the local command and keep the diagnostic output.

## How each result is checked

| Check | Passes when | Established by | What you can check yourself |
| --- | --- | --- | --- |
| quickstart-result | The result contains the expected email mention. Validate results before passing them to a downstream system. | You can open the artifact | — |
