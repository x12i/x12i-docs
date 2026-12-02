# @x12i/api-hub-llm

Use createLlmClient with a configured provider or use the prompt helpers on a local fixture. The client exposes typed and schema-checked operations.

Install with `npm install @x12i/api-hub-llm`.

## Quickstart

Use extractJson on a harmless provider response fixture. Validate the returned value against the same schema as the application.

The response satisfies the schema. Malformed or mismatched output fails validation.

## Recovery

Record the validation error and review the prompt and fixture. Use a configured provider only with approved data.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

