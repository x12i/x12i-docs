# @x12i/api-hub-jobs

Use createJobRunner with a store and poll the job until it reaches a terminal state. memoryJobStore is suitable for isolated tests.

Install with `npm install @x12i/api-hub-jobs`.

## Quickstart

Check JOB_TTL_MS and submit a deterministic fixture through the job runner in your application.

JOB_TTL_MS is 86400000. The fixture returns an ID and reaches its expected terminal state.

## Recovery

If a job expires or a process using the memory store restarts, record the lost lookup and follow the caller's retry rules.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)

