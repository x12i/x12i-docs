# Abstract reverse-write

```mermaid
flowchart LR
 UI[patchAbstract] --> Bind[bindings]
 Bind --> Rev[reverse mapping]
 Rev --> Concrete[concrete objectType patch]
 Concrete --> Data[memorix-data writer]
```
