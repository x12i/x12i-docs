# @x12i/api-hub-text

Use findIdentifiers to find email, URL, IP, CVE or domain mentions. Use keywords or distinctiveTerms to rank terms.

Install with `npm install @x12i/api-hub-text`.

## Quickstart

Call findIdentifiers on a synthetic sentence containing someone@example.org and request the email kind.

The result contains the expected email mention. Validate results before passing them to a downstream system.

## Recovery

Check identifier kind, text limit and maximum mentions if a fixture unexpectedly returns no matching item.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

