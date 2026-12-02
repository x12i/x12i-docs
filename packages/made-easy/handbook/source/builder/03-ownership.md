# Who does what {#ownership}

Four parties share this process, and keeping them apart is what makes the result trustworthy. You, the Dependency Owner, are the builder: you confirm which release of the tooling is approved, decide what the AI agents may do and accept what will run. The Documentation Owner is the user: they read what each build produces and nothing in setup needs them. The Setup AI agent does the dry run and stops whenever a pause rule says a person must decide. The Runtime AI agent does the work later, on its own. The two columns below keep the people's part and the AI agent's part apart: nothing in one column is done by the other.

You have two steps of your own, and each is there because only you can take it. The first is small: give the exact approved version and integrity in writing, so the AI agent has something firm to compare against. The second is the one that matters: read what will run and accept it. Everything mechanical is delegated, and the pause rule below is the only moment the Setup AI agent must hand control back before it finishes.

```made-easy
id: responsibility-main
type: responsibility
props:
  view: both
```

```made-easy
id: action-confirm-pin
type: human-action
props:
  kind: action
  actor: Dependency Owner
  stage: confirm
  provides:
    - version
    - integrity
  action: Confirm in writing the approved Made Easy version and its registry integrity.
  steps:
    - Open the dependency approval record for @x12i/made-easy.
    - Copy the exact version and the sha512 integrity string into the reply.
```

```made-easy
id: action-accept
type: human-action
props:
  kind: decision
  actor: Dependency Owner
  stage: accept
  action: Accept what will run, or send it back.
```

```made-easy
id: action-delegate
type: human-action
props:
  kind: delegated
  actor: Setup AI agent
  stage: dry-run
  action: Install the pinned release, run the scaffold check once, compare version and integrity, and report back.
```

```made-easy
id: pause-stop-on-wrong-copy
type: pause
props:
  rule: stop-on-wrong-copy
```

```made-easy
id: exception-stop
type: callout
props:
  variant: exception
  title: Stopping a run at once
  text: If a run does something it should not, the Dependency Owner may stop it at once, without a new dry run and without a new acceptance. Stopping is always allowed. Widening what the Runtime AI agent may do is different, and it goes through acceptance again before it takes effect.
```
