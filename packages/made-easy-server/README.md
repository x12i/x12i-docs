# @x12i/made-easy-server

The server packages Studio, the HTTP API and MCP. Start with a loopback deployment and a disposable data directory.

Install with `npm install @x12i/made-easy-server`.

## Quickstart

Run made-easy-server --help, then start it with an explicit local configuration. Request GET /healthz and open Studio.

The local health request returns ok true and Studio loads at the bound address.

## Recovery

Check startup output for port or storage errors. Keep the local test distinct from the configuration for a shared deployment.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

