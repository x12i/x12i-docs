# Platform planes (shared)

```mermaid
flowchart TB
 Studio[memorix-studio] --> Service[memorix-service]
 ExtApps[Integrator apps / SDKs] --> Service
 Service --> Metadata[metadata + metadata-runtime]
 Service --> Data[memorix-data]
 Service --> RelEng[memorix-relationships]
 Service --> Mem[memorix-memory]
 Service --> Pipe[memorix-pipeline]
 Service --> Intel[memorix-intelligence]
 Service --> Wf[workflow routes]
 Data --> Mongo[(Mongo via memorix-mongo / db-router)]
 RelEng --> RelStore[memorix-relationship-store]
 Pipe --> PipeRt[memorix-pipeline-runtime]
 Mapping[memorix-mapping] --> Pipe
 Mapping --> Data
 Format[memorix-format] --> Data
 OpxPack[memorix-opx-pack] -.-> Metadata
```

## Surfaces

| Surface | Role |
|---|---|
| `memorix-studio` | Sole UI |
| `memorix-service` | Sole HTTP API (`/api/openapi.json`) |
| `@x12i/memorix-*` | Installable libraries |
| `memorix-opx-pack` | Acceptance metadata + fixtures |
