# Building KnowX — Builders

**Audience:** Studio builders reviewing knowledge claims and running the KnowX ingest pipeline.  
**Twin:** [Developers version](../developers/BOOK.md)  
**Scenario:** Fresh `sandbox*` · install opx then knowx · `agentIds: ["knowx"]`.  
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md)  
**Status:** Operator guide for the first-party `@x12i/memorix-knowx-pack`. Live AI not required. Studio NODE/EDGE screenshots may still be placeholders.

---

## How to read this guide

1. KnowX is ordinary Memorix content plus a **knowx** agent pack — not a separate graph product.
2. Pipeline adds knowledge, associates it to other knowledge, then links novel claims to entities.
3. You review claims via workflow/confirmations; Explore shows four-field links.
4. Implementation contracts → [developers twin](../developers/BOOK.md).

---

## The central idea

> **KnowX is `contentType: "knowx"` with mandatory provenance. Services draft; the pipeline persists. Navigation is four-field relationships — never copied claim JSON.**

| You see | Meaning |
|---|---|
| NODE knowx on an employee / work item | Subject is graph-visible with provenance |
| EDGE knowx on an assertion | A claim linking subjects |
| known / novel / contradicts | Associate-knowledge classification |
| Knowledge relationship links | same-as / supports / contradicts / derived-from |
| Entity edge-from / edge-to links | Assertion attached to domain endpoints |
| Workflow + confirmations | Human review siblings |

One abstract for documents and knowledge items: **Content**. Scope with agent **`knowx`**. Always use a fresh **`sandbox*`** org.

---

## 1. Five questions every claim should answer

1. What is asserted? (label / refs)  
2. Where did it come from? (`docHash` + span)  
3. How sure is the extractor? (extraction confidence)  
4. What is the epistemic state? (hypothesis / fact / disputed / …)  
5. Who must confirm? (workflow sibling)

Extraction confidence and epistemic state are **different** fields.

---

## 2. Operator journey

1. **Install** known packs `opx` then `knowx` (explicit confirm).  
2. **Run** pipeline `knowx-ingest-associate` with text + knowledge source.  
3. **Inspect** written knowx content (NODE/EDGE).  
4. **Inspect** knowledge association links and entity edge links.  
5. **Review** assertions via workflow / confirmations when required.  
6. **Explore** four-field links — do not expect claim JSON on the link.

---

## 3. Review rules before accept

- Provenance present (`docHash` + span).  
- `data.kind` is NODE or EDGE.  
- Contradictions are visible as `knowx-contradicts` (do not silently overwrite).  
- Accept writes `confirmations`; update epistemic deliberately.  
- Never store `associated*` on content roots.

---

## 4. What builders do not do

- Do not call Mongo.  
- Do not invent a separate KnowX database.  
- Do not expect auto-install of the knowx pack.  
- Live AI extractors are optional behind your service implementation — fixtures prove the Memorix path.

---

## Related

- [Developers twin](../developers/BOOK.md) — full service contracts and pipeline map  
- [Agent packs](../../11-agent-packs-and-opx/builders/BOOK.md) · [Studio / workflow](../../09-workflow-and-studio/builders/BOOK.md)
