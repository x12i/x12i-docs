# Connector vs Memorix boundary

```mermaid
flowchart LR
  Provider[External provider] --> Conn[Connector]
  Conn -->|"ctx.http / credentials"| Crx[Credorix]
  Conn -->|"collectStream pages"| Host[Memorix host]
  Host --> Raw["*-raw records"]
  Host --> Cp[Checkpoints]
  Host --> Q[Quarantine / runs]
```

Connectors own provider choreography. Memorix owns checkpoints, exact raw persistence, deduplication, quarantine, and durable results.
