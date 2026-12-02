# @x12i/api-hub-safe-fetch

Use createSafeFetch with your application's resolver and request limits. fakeFetch can supply deterministic fixture responses.

Install with `npm install @x12i/api-hub-safe-fetch`.

## Quickstart

Use a controlled response fixture, set a small body limit and verify the client returns the approved content.

A response within the limit is accepted and an oversized fixture is rejected.

## Recovery

Record the typed error and review the target, timeout and size limits before retrying.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

