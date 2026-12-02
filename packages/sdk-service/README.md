# @x12i/sdk-service

The catalog service hosts package pages and public JSON. SDK clients use the same catalog and can fall back to the npm registry for README content.

This service is deployed as part of the x12i catalog.

## Quickstart

Open https://x12i-sdk.x12i.com/ and use x12i-sdk package @x12i/made-easy to obtain a machine-readable view.

The catalog or registry response identifies the requested package and its source. Treat an HTTP error or missing package as a failed lookup.

## Recovery

Retry a transient service error or consult the package directly on npm. Signed reviews use the SDK enrollment flow.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

