# Stories {#stories}

Each story is the one you reach by following a link from the map or from the text. These are told in plain words; the rest are written from the facts of the job.

## Option: Publish the release build {#option-publish}

Choosing this means people and the AI agent start using the guides exactly as built. There is no second review after this point, so the manifest is the last thing worth reading: it must say release, public and complete ([[check:check-release-build]]). Choose it when the report is clean and you have opened the manifest yourself.

## Option: Hold and fix the reported problems {#option-hold}

Publication waits while the listed problems are fixed and the guide is validated and built again. It costs time and nothing else, because nothing has reached anyone yet. The report is the work list ([[failure:blocking-diagnostics]]): every problem is a file and a line to open. When they are fixed, the next run starts from the beginning.

## Failure: Wrong copy {#failure-wrong-copy}

The Made Easy that ran is not the release that was approved, so even a clean report would say nothing about it. Nothing is wrong with the guides themselves; what failed is the proof. The AI agent stops, shows the installed and the approved version and integrity side by side, and tells [[party:dependency-owner|the Dependency Owner]], who knows whether the approval has changed. [[check:check-pin]] is where it is caught.

## Failure: Blocking diagnostics {#failure-blocking-diagnostics}

Release validation found problems such as a leftover placeholder or a pin that went stale. This is the tool doing its job: the guide is not ready, and the report is the work list. The AI agent reports every problem with its file and line and does not edit the guide to make them go away. [[party:documentation-owner|The Documentation Owner]] fixes them, then the next run checks the guide again. It is found at [[stage:validate|the validation step]].

## Failure: Draft mistaken for release {#failure-draft-mistaken-for-release}

Every output file exists, so the build looks finished, but it was made in draft mode: it is private, watermarked and incomplete. Nothing has been published, whatever the file list suggests. The manifest says so, and [[check:check-release-build]] reads it. The AI agent rebuilds in release mode for a public audience and reads the manifest again.

## Mechanism: Two guides from one source {#mechanism-two-guides-one-source}

The human guide and the AI agent guide are made from one bundle of files, so they cannot drift apart. The brief pins the exact AI agent guide the human guide refers to, and a change to either side shows up as a new revision. You read the human guide, the AI agent reads its own, and both say the same thing about what may be done.

## Mechanism: Draft and release modes {#mechanism-modes}

The same checks run in a draft and in a release; only how seriously they are taken changes. In a draft a leftover placeholder or a stale pin is a warning, so work can go on. In a release it blocks the build, so nothing unfinished can be published. A draft says so on every page, and the manifest records which mode built it.

## Mechanism: Pure Markdown guides {#mechanism-pure-markdown}

Every build writes both guides as plain Markdown, `guide.md` and `agent-guide.md`, with no front matter and no raw HTML. A person or a tool can read them without a browser, and the Markdown-only build needs no browser at all and is complete on its own. It is the easiest way to give an AI agent its guide.

## Mechanism: One colour system {#mechanism-one-colour-system}

A person is blue, the AI agent is orange and a system is gray, in the web pages, the PDFs and the journey diagram, and each book is coloured for its reader. Colour is never the only signal: the AI agent's shapes also have a heavier outline and a system's are dashed. When you see an orange card on a blue page, it describes what the AI agent does.

## Risk: Wrong copy unnoticed {#risk-wrong-copy-unnoticed}

The risk is quiet: the AI agent builds with whichever Made Easy it finds first and reports success, and nobody learns it was not the approved release. It is closed by making the AI agent read the installed version and integrity back from the lockfile and compare them with the approval ([[check:check-pin]]). Its own word is not the proof; the lockfile is.

## Risk: Draft reported as release {#risk-draft-reported-as-release}

The risk is that the AI agent calls a draft build a release because every output file exists. The list of files cannot tell you; only the manifest can. That is why [[check:check-release-build]] is read from the manifest, and why you are asked to open it yourself before you publish.

## Option: Publish the release build {#option-accept}

You publish the build. People and the AI agent start using the guides as written, so any mistake that remains reaches both of them. You choose it on the strength of [[check:check-release-build]] and of a build that really was a release, like [[result:result-release-build]]. If what you are looking at resembles [[result:result-draft-build]], choose [[option:rerun|rebuilding]] instead.

## Option: Rebuild in release mode {#option-rerun}

You ask for another build in release mode. It costs one more run, and nothing is published until the manifest confirms a complete, public release. Choose it when the evidence looks like [[result:result-draft-build]]: every file is there, but the manifest says draft.

## Option: Authorize a newer Made Easy release {#option-authorize}

A newer release of Made Easy can only be approved by [[party:dependency-owner|the Dependency Owner]], because it grants the AI agent new tooling. They confirm the new version and integrity, the AI agent guide is pinned and checked again for that release, and nothing runs on it until they accept again. Ask for it when the pin no longer matches what you want to be running ([[check:check-pin]]); the decision is theirs.

## Option: Escalate to the Dependency Owner {#option-escalate}

You pass the question to [[party:dependency-owner|the Dependency Owner]] before anyone decides: why did a different copy of the tooling run? In [[result:result-draft-build]] the pin held, so that build was a mistake in how it was run, not a wrong copy. Escalate when [[check:check-pin]] itself fails, or when you cannot tell whose copy ran.
