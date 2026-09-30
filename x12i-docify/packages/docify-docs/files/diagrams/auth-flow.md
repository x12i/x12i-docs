---
id: "auth-flow"
type: "plantuml"
title: "Authentication flow"
summary: "Sequence showing client login and JWT return."
packageVersion: "1.7.0"
updatedAt: "2026-08-05T09:51:16.933Z"
---
# Authentication flow (PlantUML)

**How to read this diagram:**
Read top to bottom. Left lifeline is the client UI; right is the auth service.

**Summary:**
Sequence showing client login and JWT return.

**Text alternative:**
Client sends POST /login to Auth Service; Auth Service returns 200 OK with a JWT to the client.

**Source Logic:**
```plantuml
@startuml
Client -> Auth_Service: POST /login
Auth_Service --> Client: 200 OK (JWT)
@enduml
```
