# Your job: Hash a packet and verify an evidence chain

You are an AI agent. This guide is everything you are given. You do not need anything else, and you do not read the guide written for the people.

## You are given

- **Package and approved fixture** (for example @x12i/signer), from Developer.

## What you do

1. **Run the package quickstart.** Import buildPacketManifest, emptyHead, nextLink, and verifyChain from @x12i/signer. Build a disposable packet, append one chain link, and verify the chain. _Writes local files._ You touch: Approved fixture or disposable working directory.

## What you may read

- Package exports, published quickstart and approved fixture

## What you may change

- Files in the disposable working directory used for this check

## You never

- Use production credentials, change production systems, or send private inputs to a provider

## You stop and ask first

_Nothing._

If something comes up that this guide does not cover: If chain verification fails, rebuild the packet from the same inputs and confirm the previous hash matches emptyHead for a first link. Ask Developer.

## If you are told to stop

Developer can stop you at any time: Stop the local command and keep the diagnostic output. Stop at the next safe point and say which step you reached.

## What you hand back

Report every check below exactly once, with `pass`, `fail`, `missing` or `contradictory`, what you observed and the evidence a person can open. If a check cannot be established, say `missing`: never guess. Say what you did, what you decided, what you assumed and where you deviated. Your return must say it worked from revision `sha256:9b816fb936f32a04f4d7ef8cf2793e24ab2f761a4e275cd1145ec273a0a25313`.

- **quickstart-result** — passes when The packet hash is a 64-character hex digest. verifyChain returns ok true for the synthetic link. Evidence: Capture output with secrets removed.. Cite the artifact.
