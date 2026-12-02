# @x12i/made-easy-service

MadeEasyService coordinates tenants, revision-aware updates, jobs, approvals and releases. Use a disposable tenant for a first integration.

Install with `npm install @x12i/made-easy-service`.

## Quickstart

Create a guide and read back its revision with the public service interface. Pass that revision to a subsequent edit or build.

The read returns the expected tenant and guide revision. The response identifies the result of the requested operation.

## Recovery

If the revision has moved, read the current version and resolve changes before retrying.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

