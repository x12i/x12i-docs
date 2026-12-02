# @x12i/api-hub-dns

Use normalizeDomain for input and createDnsHelper for DNS and mail records. The fake DNS backend supports tests without live queries.

Install with `npm install @x12i/api-hub-dns`.

## Quickstart

Call normalizeDomain('example.org') and confirm the expected domain. Use fakeDnsBackend in tests that require record answers.

The input normalizes to example.org and tests receive the fixture records.

## Recovery

Treat an empty answer and a resolver failure as different outcomes. Confirm the query type and domain.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

