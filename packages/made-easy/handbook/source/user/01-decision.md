# The decision {#decision}

This book is for the person who reads what comes out. The job it makes easy is **publishing a guide that people can decide from and an AI agent can follow, using Made Easy**. Made Easy takes a small bundle of Markdown and YAML files and produces two guides from it: a human guide, for the people who decide and act, and an AI agent guide, written for the agent that does the work. Both come from the same source, so they cannot drift apart. Each can be built as a web page, a PDF or pure Markdown.

Nobody is asked to do anything while a build runs. When a guide changes, the Runtime AI agent checks it, builds it in release mode and reports what it found; the person who set the process up decided once what it may do. The Documentation Owner owns the decision at the end of the job: _is this guide ready to publish?_ That is a real decision with a real cost. A guide published too early sends people and an AI agent down a path that was never checked, and a guide held back too long delays work that is waiting for it.

Made Easy exists to make that decision easy to take. It does not decide for you. It checks the bundle against a recipe, states every problem with its file and line, and refuses to produce a release while any blocking problem remains. What it leaves to you is the judgement the checks cannot make: whether the guide says the right thing.

Two facts must hold before you decide. First, the package that ran the checks must be exactly the approved release, because a different build of the tooling may apply different rules. Second, the release build must really have run in release mode, because a draft build looks finished but is private, watermarked and incomplete by design.

```made-easy
id: decision-main
type: decision
props:
  job: Publish a guide that passes every release check, built by the approved Made Easy release.
  question: Is this guide ready to publish?
  owner: Documentation Owner
  dependsOn:
    - The tooling that ran is exactly the approved @x12i/made-easy release.
    - The build ran in release mode and its manifest reports a complete, public result.
  options:
    - id: publish
      kind: accept
      label: Publish the release build
      decidedBy: Documentation Owner
      consequence: People and the AI agent start using the guides as written, so a mistake now reaches both of them.
    - id: hold
      kind: rerun
      label: Hold and fix the reported problems
      decidedBy: Documentation Owner
      consequence: Publication waits for another validation and build, which costs time but nothing else.
```
