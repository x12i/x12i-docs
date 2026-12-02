# @x12i/sdk

Import X12iClient from @x12i/sdk for catalog operations. Use @x12i/sdk/made-easy for guide authoring and building. Node.js 22.18 or later is required.

Install with `npm install @x12i/sdk`.

## Quickstart

Look up a package with the existing catalog client.

```sh
npx --package @x12i/sdk x12i-sdk package @x12i/made-easy
```

Build an authored Made Easy bundle from the same SDK install.

```js
import { buildGuide, validateGuide } from '@x12i/sdk/made-easy';

const options = { mode: 'release', audience: 'public' };
const validation = await validateGuide('./guide', options);
if (!validation.ok) throw new Error(JSON.stringify(validation.diagnostics));
const build = await buildGuide('./guide', { ...options, formats: ['md'], out: './edition' });
if (!build.ok) throw new Error(JSON.stringify(build.diagnostics));
```

The Made Easy subpath is available in SDK 1.3.0. Use
`@x12i/sdk/made-easy/contracts` for schemas and recipe definitions. See the
[Made Easy handbook](../made-easy/handbook/) for authoring, evidence and release checks.

Run x12i-sdk package @x12i/made-easy to inspect its catalog entry. Call validateGuide on a local bundle and build it with formats set to md.

The package lookup names the requested package. The guide validation succeeds and the build emits Markdown for the human and the AI agent.

## Recovery

Read the source field on catalog results when the service is unavailable. Fix the earliest error in the guide diagnostic list before rebuilding.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

