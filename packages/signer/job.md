# Hash a packet and verify an evidence chain

**The decision:** Does the observed result meet the check for this integration? _Owner: Developer._

## The journey

1. AI agent (AI agent): Run the package quickstart — Import buildPacketManifest, emptyHead, nextLink, and verifyChain from @x12i/signer. Build a disposable packet, append one chain link, and verify the chain. Writes local files. It touches: Approved fixture or disposable working directory. Then it passes to Developer.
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

**When the card is silent:** If chain verification fails, rebuild the packet from the same inputs and confirm the previous hash matches emptyHead for a first link. (ask Developer)

**Stopping it:** Developer can stop the run at any time: Stop the local command and keep the diagnostic output.

## How each result is checked

| Check | Passes when | Established by | What you can check yourself |
| --- | --- | --- | --- |
| quickstart-result | The packet hash is a 64-character hex digest. verifyChain returns ok true for the synthetic link. | You can open the artifact | — |
