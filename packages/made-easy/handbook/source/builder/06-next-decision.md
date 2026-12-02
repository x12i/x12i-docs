# The next decision {#next-decision}

With the dry run reviewed, the Dependency Owner chooses one of three next steps. A genuine pass supports handing over; a dry run that ran on the wrong copy supports another run on a clean install; and a newer release of Made Easy supports a new approval.

Each choice names who decides and the evidence behind it, so the decision can be read back later without asking anyone. Handing over is the only choice that reaches the guides, which is why it rests on the readiness check and an acceptance that still holds. Running the dry run again is cheap and safe, so when in doubt about the lockfile, run it again. Authorizing a newer release is a different kind of decision: it grants the AI agents new tooling, so it restarts the approval, the pin and the verification of the runnable example, and the go-live has to be accepted again before anything runs.

```made-easy
id: decision-next
type: decision
props:
  question: What should happen next with this setup?
  owner: Dependency Owner
  options:
    - id: accept
      kind: accept
      label: Hand over to run
      decidedBy: Dependency Owner
      consequence: The go-live is accepted and the release build starts running for every change, so any remaining mistake reaches every guide.
      evidence:
        - check:check-ready
        - result:result-ready
    - id: rerun
      kind: rerun
      label: Rerun the dry run on a clean install
      decidedBy: Dependency Owner
      consequence: Costs one more dry run; nothing is handed over until it passes.
      evidence:
        - check:check-ready
        - result:result-not-ready
    - id: authorize
      kind: authorize
      label: Authorize a newer Made Easy release
      decidedBy: Dependency Owner
      consequence: Starts a new approval, and the AI agent guides are pinned and verified again for that release before the go-live is accepted again.
      evidence:
        - check:check-ready
```
