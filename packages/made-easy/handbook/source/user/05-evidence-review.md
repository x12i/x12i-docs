# Reviewing the evidence {#evidence-review}

Two outcomes of the same job follow. In the first, the approved release built the guides in release mode and the manifest reports a complete, public result. In the second, the approved release also ran and every file is present, yet the build was a draft. Both are judged against the same two acceptance checks.

The second outcome is the one to study. It produces the guides, PDFs and a ZIP, and nothing about the file list says anything is wrong. A reader who only checks that the files exist would accept it. The manifest tells the truth: the mode is draft, the visibility is private and the result is marked incomplete. That is why the release-build check is the decisive one, and why you can check it yourself instead of trusting the AI agent's word: open `manifest.json` and read three fields.

Treat a partial result with the same suspicion. A build that produced the HTML but could not produce a PDF is private and incomplete unless partial output was explicitly allowed, and even then it is never a release.

```made-easy
id: comparison-main
type: evidence-comparison
props:
  usable: result-release-build
  flawed: result-draft-build
  decisiveChecks:
    - check-release-build
  partialWhen: The release build produced some outputs but not all of them, for example no PDF.
  invalidWhen: The manifest reports draft mode, private visibility or an incomplete result.
  recovery: Rebuild in release mode with a public audience and confirm the manifest before reporting.
```
