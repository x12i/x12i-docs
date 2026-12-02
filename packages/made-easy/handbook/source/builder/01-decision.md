# The decision {#decision}

This book is for the person who sets the process up. The job it makes easy is **publishing a guide that people can decide from and an AI agent can follow, using Made Easy**, and it makes it easy by making it run on its own: whenever a guide changes, an AI agent checks it with the approved release of Made Easy, builds both guides in release mode and reports what it found, and nobody is asked to do anything while that happens. Before that can start, someone has to say which release is approved, prove once that the build works on exactly that release, and accept what will run. That someone is the Dependency Owner, the builder, and that is you.

You own the decision at the end of setup: _is the release build ready to hand over?_ It is a real decision with a real cost. A build handed over too early runs for every change with a flaw nobody has seen, and a build held back too long leaves every guide waiting for a check that is not there yet.

Made Easy does not decide for you. It checks the bundle against a recipe, states every problem with its file and line, and refuses to produce a release while any blocking problem remains. What it leaves to you is what only you can know: which release of the tooling counts as approved, and what the AI agents are allowed to do with it.

Two facts must hold before you hand over. First, the dry run must have used exactly the approved release, because a different build of the tooling may apply different rules. Second, the dry run must have printed what the scaffold check is expected to print, so you know the release builds guides here and not only on paper.

```made-easy
id: decision-main
type: decision
props:
  job: Make the release build of a guide ready to run on its own, on the approved Made Easy release.
  question: Is the release build ready to hand over, to run without anyone setting it up again?
  owner: Dependency Owner
  dependsOn:
    - The approved @x12i/made-easy release and its registry integrity are written down once, here.
    - A dry run installs exactly that release and the scaffold check prints its expected lines on Node.js 22 or later.
  options:
    - id: handover
      kind: accept
      label: Hand over to run
      decidedBy: Dependency Owner
      consequence: The go-live is accepted and every change to a guide gets a release build on its own, so a mistake now reaches every guide.
    - id: hold
      kind: rerun
      label: Hold and fix the dry run
      decidedBy: Dependency Owner
      consequence: Nothing runs on its own until the dry run passes again, which costs time but nothing else.
```
