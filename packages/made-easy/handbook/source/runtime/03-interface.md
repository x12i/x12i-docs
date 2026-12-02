# Interface {#interface}

The same operations are available from the SDK, the CLI, the HTTP API and MCP tools, and all four return the same diagnostics and the same revision for the same bundle. The SDK is the reference; the other three are thin adapters over one service.

```made-easy
id: interface-main
type: code
props:
  language: ts
  caption: The SDK calls the job makes
  code: |
    import { createGuide, validateGuide, buildGuide, memorySource } from '@x12i/made-easy';

    const { files } = await createGuide({ recipe: 'sdk.handbook', subject: { name: 'My product' } });
    const report = await validateGuide(memorySource(files), { mode: 'release', audience: 'public' });
    // report.ok, report.summary, report.diagnostics[] with path, line, pointer and blockId

    const result = await buildGuide('./my-guide', { mode: 'release', audience: 'public', out: './dist/my-guide' });
    // result.status is 'succeeded' | 'partial' | 'failed'; result.complete and result.visibility say what you may publish
```

The two guides are plain files you can read. Every build writes `guide.md` (the human guide) and `agent-guide.md` (your own guide), as pure Markdown with no front matter and no raw HTML. Building only those two with `formats: ['md']` is complete and needs no browser. The journey diagram of the job is available on its own, as an SVG image, as Mermaid source or as numbered text.

```made-easy
id: interface-guides
type: code
props:
  language: ts
  caption: Build only the Markdown guides, and draw the journey
  code: |
    import { buildGuide, journeyGuide } from '@x12i/made-easy';

    await buildGuide('./my-guide', { mode: 'release', audience: 'public', formats: ['md'], out: './dist/md' });
    // ./dist/md/guide.md, ./dist/md/agent-guide.md and manifest.json; no browser was needed

    const svg = await journeyGuide('./my-guide', { format: 'svg' });
    // svg.ok, svg.content; format 'mermaid' or 'markdown' gives the same journey as source or as numbered text
```

```made-easy
id: interface-cli
type: code
props:
  language: sh
  caption: The same through the CLI
  code: |
    npx made-easy build ./my-guide --mode release --audience public --format md --out ./dist/md
    npx made-easy journey ./my-guide --format mermaid
    npx made-easy check-return ./my-guide ./return.json   # check your JSON return against the brief
```

When the guide lives in the hosted service, builds are jobs. Start one with an `Idempotency-Key` so a retried request returns the same job instead of starting another, then poll the job and download its artifacts.

```made-easy
id: interface-http
type: code
props:
  language: sh
  caption: The same build through the HTTP API
  code: |
    curl -sS -X POST "$BASE/v1/guide-build-jobs" \
      -H "Authorization: Bearer $TOKEN" \
      -H "Idempotency-Key: build-my-guide-1" \
      -H "Content-Type: application/json" \
      -d '{"source":{"kind":"guide","guideId":"my-guide"},"mode":"release","audience":"public"}'
    # 202 with a job; poll GET $BASE/v1/guide-jobs/<id> until status is succeeded, failed or cancelled
    # then GET each artifact URL listed on the job. Artifact HTML is served sandboxed, as an attachment.
```

```made-easy
id: interface-mcp
type: code
props:
  language: text
  caption: The same build through MCP tools
  code: |
    made_easy_validate_guide { guideId, mode: "release", audience: "public" }
    made_easy_build_guide { guideId, mode: "release", audience: "public", idempotencyKey }
    made_easy_get_guide_job { jobId }          -> artifacts as resource links; read each link for its bytes
    made_easy_approve_guide_revision { guideId, revision }
    made_easy_release_guide { guideId, revision, jobId }
```

A release is deliberately hard to do by accident. It needs a succeeded, complete, public, release-mode build of exactly the revision being released, and an approval of that same revision from someone with the reviewer role. An approval of an earlier revision does not carry over.
