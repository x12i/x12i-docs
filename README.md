# x12i package documentation

Each package has a quickstart, a human guide, and an AI agent guide built with Made Easy.
The guide source, generated Markdown, and machine-readable brief live together.

| Package | Quickstart |
| --- | --- |
| [`@x12i/sdk`](./packages\sdk/) | Find a package and build a Made Easy guide |
| [`@x12i/sdk-service`](./packages\sdk-service/) | Read the public x12i package catalog |
| [`@x12i/api-hub`](./packages\api-hub/) | Choose the API Hub entry point |
| [`@x12i/api-hub-cache`](./packages\api-hub-cache/) | Reuse a result for its configured cache lifetime |
| [`@x12i/api-hub-core`](./packages\api-hub-core/) | Read the shared capability contract and error model |
| [`@x12i/api-hub-crawl`](./packages\api-hub-crawl/) | Extract a bounded set of pages from an approved site |
| [`@x12i/api-hub-dns`](./packages\api-hub-dns/) | Validate and normalize a domain before looking up records |
| [`@x12i/api-hub-documents`](./packages\api-hub-documents/) | Convert an approved document to Markdown |
| [`@x12i/api-hub-files`](./packages\api-hub-files/) | Decode an input and choose its storage lifetime |
| [`@x12i/api-hub-gateway`](./packages\api-hub-gateway/) | Check the REST gateway and discover available operations |
| [`@x12i/api-hub-jobs`](./packages\api-hub-jobs/) | Run an asynchronous job and check its result lifetime |
| [`@x12i/api-hub-llm`](./packages\api-hub-llm/) | Validate an LLM response against the application schema |
| [`@x12i/api-hub-mcp`](./packages\api-hub-mcp/) | Discover and call a Hub capability over MCP |
| [`@x12i/api-hub-models`](./packages\api-hub-models/) | Test a hosted model polling flow with scripted results |
| [`@x12i/api-hub-rdap`](./packages\api-hub-rdap/) | Look up a domain through the RDAP client |
| [`@x12i/api-hub-reports`](./packages\api-hub-reports/) | Render a simple Markdown report |
| [`@x12i/api-hub-runtime`](./packages\api-hub-runtime/) | Invoke a capability through the shared runtime |
| [`@x12i/api-hub-safe-fetch`](./packages\api-hub-safe-fetch/) | Fetch a public resource through the bounded HTTP client |
| [`@x12i/api-hub-search`](./packages\api-hub-search/) | Run a bounded search with an approved query |
| [`@x12i/api-hub-text`](./packages\api-hub-text/) | Extract identifiers or terms from approved text |
| [`@x12i/api-hub-upstream`](./packages\api-hub-upstream/) | Check whether a proxy capability is enabled |
| [`@x12i/made-easy`](./packages\made-easy/) | Build a human guide and a matching AI agent guide |
| [`@x12i/made-easy-api`](./packages\made-easy-api/) | Expose the Made Easy service over HTTP |
| [`@x12i/made-easy-cli`](./packages\made-easy-cli/) | Validate and build a Made Easy guide from a terminal |
| [`@x12i/made-easy-editor`](./packages\made-easy-editor/) | Connect a React guide editor to a Made Easy server |
| [`@x12i/made-easy-mcp`](./packages\made-easy-mcp/) | Connect a code agent to Made Easy tools |
| [`@x12i/made-easy-server`](./packages\made-easy-server/) | Run Made Easy Studio and its API locally |
| [`@x12i/made-easy-service`](./packages\made-easy-service/) | Manage guide revisions and releases through the service |

## Build the guides

Use Node.js 22.18 or later and run `npm install`, `npm run build`, then `npm run check`.
Edit the package’s `job.yaml` and its quickstart together. The build validates each card in release mode.
The Made Easy handbook also includes its complete source bundle.
