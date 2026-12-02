# @x12i/signer

Electronic signature core: packet manifests, evidence hash chains, PDF screening, completion verify, and seal/render ports. Node.js 22 or later is required.

Install with `npm install @x12i/signer`.

## Quickstart

```js
import { buildPacketManifest, emptyHead, nextLink, verifyChain } from '@x12i/signer';

const hex = (ch) => ch.repeat(64);
const { manifest, hash } = buildPacketManifest({
  envelopeId: 'env_1',
  agreementId: 'agr_1',
  ordinal: 1,
  documents: [{ id: 'd1', name: 'a.pdf', sha256: hex('a'), pages: 1, order: 1 }],
  fields: [],
  recipients: [{ id: 'r1', role: 'signer', group: 1, required: true, authProfile: 'none', locale: 'en' }],
  disclosures: [],
  policy: { version: 1, profile: 'standard_web' },
  pins: [],
  templateVersionId: null,
});
const link = nextLink(emptyHead('env_1'), {
  type: 'envelope.sent',
  envelopeId: 'env_1',
  recipientId: null,
  actionId: null,
  at: '2026-11-06T09:00:00.000Z',
  data: {},
});
const report = verifyChain('env_1', [link]);
console.log(manifest.envelopeId, hash.length, report.ok);
```

Import buildPacketManifest, emptyHead, nextLink, and verifyChain from @x12i/signer. Build a disposable packet, append one chain link, and verify the chain.

The packet hash is a 64-character hex digest. verifyChain returns ok true for the synthetic link.

## Recovery

If chain verification fails, rebuild the packet from the same inputs and confirm the previous hash matches emptyHead for a first link.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
