# x12i package documentation

Each package has a quickstart, a human guide, and an AI agent guide built with Made Easy.
The guide source, generated Markdown, and machine-readable brief live together.
Public usage samples live under the [`x12i-sdk`](https://github.com/x12i-sdk) organization; product source stays private.

| Package | Quickstart |
| --- | --- |
| [`@x12i/ai-dispatcher`](./packages/ai-dispatcher/) | Verify @x12i/ai-dispatcher using the public usage sample |
| [`@x12i/ai-dispatcher-client`](./packages/ai-dispatcher-client/) | Verify @x12i/ai-dispatcher-client using the public usage sample |
| [`@x12i/api-hub`](./packages/api-hub/) | Choose the API Hub entry point |
| [`@x12i/api-hub-cache`](./packages/api-hub-cache/) | Reuse a result for its configured cache lifetime |
| [`@x12i/api-hub-core`](./packages/api-hub-core/) | Read the shared capability contract and error model |
| [`@x12i/api-hub-crawl`](./packages/api-hub-crawl/) | Extract a bounded set of pages from an approved site |
| [`@x12i/api-hub-dns`](./packages/api-hub-dns/) | Validate and normalize a domain before looking up records |
| [`@x12i/api-hub-documents`](./packages/api-hub-documents/) | Convert an approved document to Markdown |
| [`@x12i/api-hub-files`](./packages/api-hub-files/) | Decode an input and choose its storage lifetime |
| [`@x12i/api-hub-gateway`](./packages/api-hub-gateway/) | Check the REST gateway and discover available operations |
| [`@x12i/api-hub-jobs`](./packages/api-hub-jobs/) | Run an asynchronous job and check its result lifetime |
| [`@x12i/api-hub-llm`](./packages/api-hub-llm/) | Validate an LLM response against the application schema |
| [`@x12i/api-hub-mcp`](./packages/api-hub-mcp/) | Discover and call a Hub capability over MCP |
| [`@x12i/api-hub-models`](./packages/api-hub-models/) | Test a hosted model polling flow with scripted results |
| [`@x12i/api-hub-rdap`](./packages/api-hub-rdap/) | Look up a domain through the RDAP client |
| [`@x12i/api-hub-reports`](./packages/api-hub-reports/) | Render a simple Markdown report |
| [`@x12i/api-hub-runtime`](./packages/api-hub-runtime/) | Invoke a capability through the shared runtime |
| [`@x12i/api-hub-safe-fetch`](./packages/api-hub-safe-fetch/) | Fetch a public resource through the bounded HTTP client |
| [`@x12i/api-hub-search`](./packages/api-hub-search/) | Run a bounded search with an approved query |
| [`@x12i/api-hub-text`](./packages/api-hub-text/) | Extract identifiers or terms from approved text |
| [`@x12i/api-hub-upstream`](./packages/api-hub-upstream/) | Check whether a proxy capability is enabled |
| [`@x12i/api-live-view`](./packages/api-live-view/) | Verify @x12i/api-live-view using the public usage sample |
| [`@x12i/audit-client`](./packages/audit-client/) | Construct a typed audit read client |
| [`@x12i/audit-contracts`](./packages/audit-contracts/) | Parse a safe audit fact draft |
| [`@x12i/audit-mongo`](./packages/audit-mongo/) | Confirm the Mongo audit ledger factory export |
| [`@x12i/audit-producer`](./packages/audit-producer/) | Register a producer manifest and build a commit intent |
| [`@x12i/audit-service`](./packages/audit-service/) | Ingest a fact into an in-memory audit ledger |
| [`@x12i/audit-testing`](./packages/audit-testing/) | Build an in-memory audit fixture |
| [`@x12i/backups-agent`](./packages/backups-agent/) | Verify @x12i/backups-agent using the public usage sample |
| [`@x12i/backups-client`](./packages/backups-client/) | Verify @x12i/backups-client using the public usage sample |
| [`@x12i/backups-costs`](./packages/backups-costs/) | Verify @x12i/backups-costs using the public usage sample |
| [`@x12i/bedrock-runtime`](./packages/bedrock-runtime/) | Verify @x12i/bedrock-runtime using the public usage sample |
| [`@x12i/cc-toolbox`](./packages/cc-toolbox/) | Verify @x12i/cc-toolbox using the public usage sample |
| [`@x12i/connectix-client`](./packages/connectix-client/) | Verify @x12i/connectix-client using the public usage sample |
| [`@x12i/connectix-contracts`](./packages/connectix-contracts/) | Verify @x12i/connectix-contracts using the public usage sample |
| [`@x12i/connectix-docs`](./packages/connectix-docs/) | Verify @x12i/connectix-docs using the public usage sample |
| [`@x12i/connectix-simulator`](./packages/connectix-simulator/) | Verify @x12i/connectix-simulator using the public usage sample |
| [`@x12i/connectix-tools`](./packages/connectix-tools/) | Verify @x12i/connectix-tools using the public usage sample |
| [`@x12i/core-service`](./packages/core-service/) | Verify @x12i/core-service using the public usage sample |
| [`@x12i/credorix`](./packages/credorix/) | Verify @x12i/credorix using the public usage sample |
| [`@x12i/credorix-client`](./packages/credorix-client/) | Verify @x12i/credorix-client using the public usage sample |
| [`@x12i/credorix-core`](./packages/credorix-core/) | Verify @x12i/credorix-core using the public usage sample |
| [`@x12i/credorix-docs`](./packages/credorix-docs/) | Verify @x12i/credorix-docs using the public usage sample |
| [`@x12i/credorix-fastify`](./packages/credorix-fastify/) | Verify @x12i/credorix-fastify using the public usage sample |
| [`@x12i/credorix-providers`](./packages/credorix-providers/) | Verify @x12i/credorix-providers using the public usage sample |
| [`@x12i/credorix-service`](./packages/credorix-service/) | Verify @x12i/credorix-service using the public usage sample |
| [`@x12i/docifier`](./packages/docifier/) | Verify @x12i/docifier using the public usage sample |
| [`@x12i/docifier-reader`](./packages/docifier-reader/) | Verify @x12i/docifier-reader using the public usage sample |
| [`@x12i/docify`](./packages/docify/) | Verify @x12i/docify using the public usage sample |
| [`@x12i/docify-core`](./packages/docify-core/) | Verify @x12i/docify-core using the public usage sample |
| [`@x12i/docify-docs`](./packages/docify-docs/) | Verify @x12i/docify-docs using the public usage sample |
| [`@x12i/docify-export`](./packages/docify-export/) | Verify @x12i/docify-export using the public usage sample |
| [`@x12i/docify-product-site`](./packages/docify-product-site/) | Verify @x12i/docify-product-site using the public usage sample |
| [`@x12i/docify-render`](./packages/docify-render/) | Verify @x12i/docify-render using the public usage sample |
| [`@x12i/docify-screenshots`](./packages/docify-screenshots/) | Verify @x12i/docify-screenshots using the public usage sample |
| [`@x12i/docify-sdk`](./packages/docify-sdk/) | Verify @x12i/docify-sdk using the public usage sample |
| [`@x12i/docify-theme`](./packages/docify-theme/) | Verify @x12i/docify-theme using the public usage sample |
| [`@x12i/docify-web`](./packages/docify-web/) | Verify @x12i/docify-web using the public usage sample |
| [`@x12i/doctor-x`](./packages/doctor-x/) | Verify @x12i/doctor-x using the public usage sample |
| [`@x12i/email-service`](./packages/email-service/) | Connect a mailbox helper without production credentials |
| [`@x12i/hook-extract`](./packages/hook-extract/) | Verify @x12i/hook-extract using the public usage sample |
| [`@x12i/hybrid-database`](./packages/hybrid-database/) | Verify @x12i/hybrid-database using the public usage sample |
| [`@x12i/hybrid-docstore`](./packages/hybrid-docstore/) | Verify @x12i/hybrid-docstore using the public usage sample |
| [`@x12i/hybrid-graph`](./packages/hybrid-graph/) | Verify @x12i/hybrid-graph using the public usage sample |
| [`@x12i/knowx-docs`](./packages/knowx-docs/) | Verify @x12i/knowx-docs using the public usage sample |
| [`@x12i/knowx-sdk`](./packages/knowx-sdk/) | Verify @x12i/knowx-sdk using the public usage sample |
| [`@x12i/knowx-server`](./packages/knowx-server/) | Verify @x12i/knowx-server using the public usage sample |
| [`@x12i/knowx-ui`](./packages/knowx-ui/) | Verify @x12i/knowx-ui using the public usage sample |
| [`@x12i/made-easy`](./packages/made-easy/) | Build a human guide and a matching AI agent guide |
| [`@x12i/made-easy-api`](./packages/made-easy-api/) | Expose the Made Easy service over HTTP |
| [`@x12i/made-easy-cli`](./packages/made-easy-cli/) | Validate and build a Made Easy guide from a terminal |
| [`@x12i/made-easy-editor`](./packages/made-easy-editor/) | Connect a React guide editor to a Made Easy server |
| [`@x12i/made-easy-mcp`](./packages/made-easy-mcp/) | Connect a code agent to Made Easy tools |
| [`@x12i/made-easy-server`](./packages/made-easy-server/) | Run Made Easy Studio and its API locally |
| [`@x12i/made-easy-service`](./packages/made-easy-service/) | Manage guide revisions and releases through the service |
| [`@x12i/magit-sdk-usecase-docs`](./packages/magit-sdk-usecase-docs/) | Verify @x12i/magit-sdk-usecase-docs using the public usage sample |
| [`@x12i/memorix-agent-assistants`](./packages/memorix-agent-assistants/) | Verify @x12i/memorix-agent-assistants using the public usage sample |
| [`@x12i/memorix-client`](./packages/memorix-client/) | Verify @x12i/memorix-client using the public usage sample |
| [`@x12i/memorix-client-api`](./packages/memorix-client-api/) | Verify @x12i/memorix-client-api using the public usage sample |
| [`@x12i/memorix-client-api-client`](./packages/memorix-client-api-client/) | Verify @x12i/memorix-client-api-client using the public usage sample |
| [`@x12i/memorix-data`](./packages/memorix-data/) | Verify @x12i/memorix-data using the public usage sample |
| [`@x12i/memorix-docs`](./packages/memorix-docs/) | Verify @x12i/memorix-docs using the public usage sample |
| [`@x12i/memorix-format`](./packages/memorix-format/) | Verify @x12i/memorix-format using the public usage sample |
| [`@x12i/memorix-host`](./packages/memorix-host/) | Verify @x12i/memorix-host using the public usage sample |
| [`@x12i/memorix-in-memory`](./packages/memorix-in-memory/) | Verify @x12i/memorix-in-memory using the public usage sample |
| [`@x12i/memorix-knowx-pack`](./packages/memorix-knowx-pack/) | Verify @x12i/memorix-knowx-pack using the public usage sample |
| [`@x12i/memorix-mapping`](./packages/memorix-mapping/) | Verify @x12i/memorix-mapping using the public usage sample |
| [`@x12i/memorix-metadata`](./packages/memorix-metadata/) | Verify @x12i/memorix-metadata using the public usage sample |
| [`@x12i/memorix-metadata-runtime`](./packages/memorix-metadata-runtime/) | Verify @x12i/memorix-metadata-runtime using the public usage sample |
| [`@x12i/memorix-opx-pack`](./packages/memorix-opx-pack/) | Verify @x12i/memorix-opx-pack using the public usage sample |
| [`@x12i/memorix-relationship-store`](./packages/memorix-relationship-store/) | Verify @x12i/memorix-relationship-store using the public usage sample |
| [`@x12i/memorix-relationships`](./packages/memorix-relationships/) | Verify @x12i/memorix-relationships using the public usage sample |
| [`@x12i/memorix-scoper`](./packages/memorix-scoper/) | Verify @x12i/memorix-scoper using the public usage sample |
| [`@x12i/memorix-scoper-contracts`](./packages/memorix-scoper-contracts/) | Verify @x12i/memorix-scoper-contracts using the public usage sample |
| [`@x12i/memorix-scoper-functions`](./packages/memorix-scoper-functions/) | Verify @x12i/memorix-scoper-functions using the public usage sample |
| [`@x12i/memorix-scoper-pagx`](./packages/memorix-scoper-pagx/) | Verify @x12i/memorix-scoper-pagx using the public usage sample |
| [`@x12i/memorix-scoper-sdk`](./packages/memorix-scoper-sdk/) | Verify @x12i/memorix-scoper-sdk using the public usage sample |
| [`@x12i/memorix-scoper-service`](./packages/memorix-scoper-service/) | Verify @x12i/memorix-scoper-service using the public usage sample |
| [`@x12i/memorix-sdk`](./packages/memorix-sdk/) | Verify @x12i/memorix-sdk using the public usage sample |
| [`@x12i/memorix-service`](./packages/memorix-service/) | Verify @x12i/memorix-service using the public usage sample |
| [`@x12i/memorix-skill-adaptive`](./packages/memorix-skill-adaptive/) | Verify @x12i/memorix-skill-adaptive using the public usage sample |
| [`@x12i/memorix-skill-context`](./packages/memorix-skill-context/) | Verify @x12i/memorix-skill-context using the public usage sample |
| [`@x12i/memorix-skill-process`](./packages/memorix-skill-process/) | Verify @x12i/memorix-skill-process using the public usage sample |
| [`@x12i/memorix-skills`](./packages/memorix-skills/) | Verify @x12i/memorix-skills using the public usage sample |
| [`@x12i/memorix-storifier`](./packages/memorix-storifier/) | Verify @x12i/memorix-storifier using the public usage sample |
| [`@x12i/mongo-patcher`](./packages/mongo-patcher/) | Verify @x12i/mongo-patcher using the public usage sample |
| [`@x12i/nexum`](./packages/nexum/) | Verify @x12i/nexum using the public usage sample |
| [`@x12i/openrouter-runtime`](./packages/openrouter-runtime/) | Verify @x12i/openrouter-runtime using the public usage sample |
| [`@x12i/opx-docs`](./packages/opx-docs/) | Verify @x12i/opx-docs using the public usage sample |
| [`@x12i/ports-manager`](./packages/ports-manager/) | Verify @x12i/ports-manager using the public usage sample |
| [`@x12i/process-observatory`](./packages/process-observatory/) | Verify @x12i/process-observatory using the public usage sample |
| [`@x12i/process-studio`](./packages/process-studio/) | Verify @x12i/process-studio using the public usage sample |
| [`@x12i/process-viewer`](./packages/process-viewer/) | Verify @x12i/process-viewer using the public usage sample |
| [`@x12i/provider-metadata`](./packages/provider-metadata/) | Verify @x12i/provider-metadata using the public usage sample |
| [`@x12i/record-viewer`](./packages/record-viewer/) | Verify @x12i/record-viewer using the public usage sample |
| [`@x12i/sdk`](./packages/sdk/) | Find a package and build a Made Easy guide |
| [`@x12i/sdk-service`](./packages/sdk-service/) | Read the public x12i package catalog |
| [`@x12i/signer`](./packages/signer/) | Hash a packet and verify an evidence chain |
| [`@x12i/signer-pdf`](./packages/signer-pdf/) | Stamp and inspect a local PDF signature appearance |
| [`@x12i/ssh`](./packages/ssh/) | Verify @x12i/ssh using the public usage sample |
| [`@x12i/step-execution`](./packages/step-execution/) | Verify @x12i/step-execution using the public usage sample |
| [`@x12i/streamix-core`](./packages/streamix-core/) | Classify activity direction for a scope |
| [`@x12i/streamix-services`](./packages/streamix-services/) | Load Streamix project config and demo seed helpers |
| [`@x12i/streamixview`](./packages/streamixview/) | Render a synthetic activity list without a service connection |
| [`@x12i/ui-toolkit`](./packages/ui-toolkit/) | Verify @x12i/ui-toolkit using the public usage sample |
| [`@x12i/xml-api-helper`](./packages/xml-api-helper/) | Verify @x12i/xml-api-helper using the public usage sample |
| [`@x12i/xtivix`](./packages/xtivix/) | Verify @x12i/xtivix using the public usage sample |
| [`@x12i/xtivix-adapter-bedrock`](./packages/xtivix-adapter-bedrock/) | Verify @x12i/xtivix-adapter-bedrock using the public usage sample |
| [`@x12i/xtivix-adapter-canonical`](./packages/xtivix-adapter-canonical/) | Verify @x12i/xtivix-adapter-canonical using the public usage sample |
| [`@x12i/xtivix-adapter-cloudflare`](./packages/xtivix-adapter-cloudflare/) | Verify @x12i/xtivix-adapter-cloudflare using the public usage sample |
| [`@x12i/xtivix-adapter-openrouter`](./packages/xtivix-adapter-openrouter/) | Verify @x12i/xtivix-adapter-openrouter using the public usage sample |
| [`@x12i/xtivix-conformance`](./packages/xtivix-conformance/) | Verify @x12i/xtivix-conformance using the public usage sample |
| [`@x12i/xtivix-core`](./packages/xtivix-core/) | Verify @x12i/xtivix-core using the public usage sample |
| [`@x12i/xtivix-schema`](./packages/xtivix-schema/) | Verify @x12i/xtivix-schema using the public usage sample |
| [`@x12i/xtivix-sink-langfuse`](./packages/xtivix-sink-langfuse/) | Verify @x12i/xtivix-sink-langfuse using the public usage sample |

## Build the guides

Use Node.js 22.18 or later and run `npm install`, `npm run build`, then `npm run check`.
Edit the package’s `job.yaml` and its quickstart together. The build validates each card in release mode.
The Made Easy handbook also includes its complete source bundle.
