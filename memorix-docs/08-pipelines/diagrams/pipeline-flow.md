# Pipeline flow

```mermaid
flowchart LR
 Trigger[Schedule / on-demand] --> Steps[Steps]
 Steps --> Map[map]
 Steps --> Svc[service]
 Steps --> Write[write]
 Steps --> Relate[relate]
 Write --> Ledger[pipeline-runtime]
```
