# The next decision {#next-decision}

With the evidence reviewed, the Documentation Owner chooses one of four next steps. A genuine release build supports publishing; the draft build supports a rerun, and a copy of the tooling that does not match the pin supports an escalation to the Dependency Owner.

Each choice names who decides and the evidence behind it, so the decision can be read back later without asking anyone. Publishing is the only choice that reaches people and the AI agent, which is why it rests on the release-build check and a manifest that says release, public and complete. Rebuilding is cheap and safe, so when in doubt about the manifest, rebuild. Authorizing a newer release is a different kind of decision, and it is not yours: it grants the AI agent new tooling, so only the Dependency Owner can make it. It restarts the approval, the pin and the verification of the runnable example, and nothing runs on the new release until the Dependency Owner accepts again.

```made-easy
id: decision-next
type: decision
props:
  question: What should happen next with this guide?
  owner: Documentation Owner
  options:
    - id: accept
      kind: accept
      label: Publish the release build
      decidedBy: Documentation Owner
      consequence: People and the AI agent start using the guides, so any remaining mistake reaches both of them.
      evidence:
        - check:check-release-build
        - result:result-release-build
    - id: rerun
      kind: rerun
      label: Rebuild in release mode
      decidedBy: Documentation Owner
      consequence: Costs one more build; nothing is published until the manifest confirms a complete, public release.
      evidence:
        - check:check-release-build
        - result:result-draft-build
    - id: authorize
      kind: authorize
      label: Authorize a newer Made Easy release
      decidedBy: Dependency Owner
      consequence: Starts a new approval, and the AI agent guide is pinned and verified again for that release before anything runs on it.
      evidence:
        - check:check-pin
    - id: escalate
      kind: escalate
      label: Escalate to the Dependency Owner
      decidedBy: Dependency Owner
      consequence: They explain why a different copy of the tooling ran before anyone decides.
      evidence:
        - result:result-draft-build
```
