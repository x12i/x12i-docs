# @x12i/api-hub-gateway

The gateway exposes health, OpenAPI and capability calls. Start it against an approved runtime or call buildGateway with one.

Install with `npm install @x12i/api-hub-gateway`.

## Quickstart

Request GET /healthz followed by GET /openapi.json on the configured gateway. Choose a listed operation and test it with a harmless fixture.

Health returns ok true and the OpenAPI document identifies the expected operation.

## Recovery

If the capability is unavailable, use the response code and details to check its input, service connection and catalog status.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

