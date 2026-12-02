# @x12i/api-hub-files

Use decodeBase64 before passing bytes to a configured object store. memoryObjectStore is suitable for a disposable test.

Install with `npm install @x12i/api-hub-files`.

## Quickstart

Pass the Base64 string aGk= to decodeBase64 and decode the returned bytes as UTF-8.

The decoded content is hi. A fixture that exceeds the byte limit is rejected.

## Recovery

Confirm the declared encoding and size. Configure durable storage when objects must survive a process restart.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

