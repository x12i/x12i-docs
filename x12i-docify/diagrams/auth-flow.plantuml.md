---
id: auth-flow
type: plantuml
title: Authentication flow
summary: Sequence showing client login and JWT return.
textAlternative: Client sends POST /login to Auth Service; Auth Service returns 200 OK with a JWT to the client.
howToRead: Read top to bottom. Left lifeline is the client UI; right is the auth service.
tags: [auth, sequence]
---

```plantuml
@startuml
Client -> Auth_Service: POST /login
Auth_Service --> Client: 200 OK (JWT)
@enduml
```
