# Who does what {#ownership}

Nobody is asked to do anything while a run happens, and keeping the parties apart is what makes the result trustworthy. The Runtime AI agent installs, validates, builds and reports, and stops whenever a pause rule says so. The Dependency Owner, who set the process up, decided once what the agent may do and is the one told when a run stops. The Documentation Owner reads what comes out. The two columns below keep the people's part and the AI agent's part apart: nothing in one column is done by the other.

The Documentation Owner never needs to run a command. Their part is to read this guide, judge whether the guide it is about says the right thing, and decide what to do with the outcome. Everything mechanical is delegated, and the pause rule below is the only moment the AI agent hands control back before finishing.

```made-easy
id: responsibility-main
type: responsibility
props:
  view: both
```

```made-easy
id: action-delegate
type: human-action
props:
  kind: delegated
  actor: Runtime AI agent
  stage: install
  action: Install the pinned release, validate and build in release mode, and report the manifest facts and any diagnostics.
```

```made-easy
id: pause-stop-on-wrong-copy
type: pause
props:
  rule: stop-on-wrong-copy
```

```made-easy
id: exception-hotfix
type: callout
props:
  variant: exception
  title: Urgent corrections
  text: If a published guide contains an error that could cause harm, the Documentation Owner may withdraw it at once without a new release build. Withdrawal is a human decision made after a run, outside it; the correction still goes through the normal release path before the guide is published again.
```
