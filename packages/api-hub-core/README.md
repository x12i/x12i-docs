# @x12i/api-hub-core

The core package defines capability requests, service context, OpenAPI generation and error envelopes.

Install with `npm install @x12i/api-hub-core`.

## Quickstart

Import HTTP_STATUS and ERROR_CODES to map a contract error to its HTTP status.

HTTP_STATUS.invalid_input is 400. The client can read the stable error code without parsing prose.

## Recovery

Use the error code to decide whether to correct input, wait and retry, or select another capability.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

