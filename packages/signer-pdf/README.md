# @x12i/signer-pdf

PDF appearance stamp and flag-gated PAdES-B / PAdES-T adapter for @x12i/signer. Not PAdES-LTA. Node.js 22 or later is required. Peer @x12i/signer is required.

Install with `npm install @x12i/signer-pdf @x12i/signer`.

## Quickstart

```js
import { createSelfSignedRsaIdentity } from '@x12i/signer-pdf';

const identity = await createSelfSignedRsaIdentity('demo-local');
console.log(identity.certificatePem.includes('BEGIN CERTIFICATE'));
```

Import createSelfSignedRsaIdentity from @x12i/signer-pdf and create a disposable local RSA identity for local_fast mode tests.

createSelfSignedRsaIdentity returns a certificate PEM that includes BEGIN CERTIFICATE.

## Recovery

If identity creation fails, confirm Node crypto is available and retry with a fresh working directory.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
