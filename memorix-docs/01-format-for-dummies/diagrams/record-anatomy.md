# Record anatomy

```text
memorix-record/2
├─ format
├─ recordId ← subject identity
├─ revision
├─ objectType
├─ contentType
├─ dataCategory
├─ concept ← title + identifiers
├─ data ← payload
├─ analytics? / enrichment? / insights?
└─ _system ← state, timestamps, provenance
```

# Composition vs relationship

```mermaid
flowchart TB
 subgraph sameSubject [Same recordId = composition]
 S1[snapshots]
 S2[workflow]
 S3[knowx NODE]
 end
 subgraph otherSubject [Other recordId]
 T1[snapshots]
 end
 S1 -->|"four-field link"| T1
```
