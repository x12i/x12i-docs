# Memory → pipeline → links

```mermaid
flowchart LR
 Src[Source] --> Mem[Memory raw]
 Mem --> Pipe[Pipeline]
 Pipe --> Content[Subject content]
 Pipe --> Rel[Relationship engine]
 Rel --> Store[Four-field store]
```
