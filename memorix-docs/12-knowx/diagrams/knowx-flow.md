# KnowX architecture

```text
text + knowledgeSource
  → knowx-extract (drafts)
  → write-record contentType=knowx
      ├─ NODE on employees / work-items / …
      └─ EDGE on assertions
  → knowx-associate-knowledge → relationship-write
      (same-as / supports / contradicts / derived-from)
  → knowx-associate-entities → relationship-write
      (edge-from / edge-to)
  → optional workflow + confirmations (human review)
```

```mermaid
flowchart LR
  Src[text plus knowledge source] --> Extract[knowx-extract]
  Extract --> Write[write-record knowx]
  Write --> AssocK[knowx-associate-knowledge]
  AssocK --> RelK[relationship-write]
  RelK --> AssocE[knowx-associate-entities]
  AssocE --> RelE[relationship-write]
  RelE --> Review[optional workflow review]
```

Agent: `knowx` (child of `opx`). Services do not persist; pipeline ports do.
