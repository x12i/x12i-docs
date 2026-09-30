# Studio map

```mermaid
flowchart TB
 subgraph Design
 A[Agents] --> T[Types]
 T --> Abs[Abstracts]
 Abs --> Rel[Relationships]
 Rel --> Pipe[Pipelines]
 end
 subgraph Operate
 R[Runs] --> F[Failures]
 F --> Art[Artifacts]
 end
 subgraph Explore
 C[Compose] --> L[Links]
 L --> W[Workflow]
 end
 Design --> Operate --> Explore
```
