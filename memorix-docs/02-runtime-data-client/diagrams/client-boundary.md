# Client boundary

```mermaid
flowchart LR
 App[Integrator app] --> HTTP[memorix-service]
 HTTP --> Data[memorix-data]
 App -.->|forbidden| Mongo[(Mongo)]
```
