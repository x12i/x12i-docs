---
id: "memorix-records"
type: "api"
title: "Memorix records API"
summary: "Read and conditionally write Memorix records with revision preconditions."
why: "Agents and services need exact revision-safe operations."
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Memorix records API

Read and conditionally write Memorix records with revision preconditions.

## Why

Agents and services need exact revision-safe operations.

## GET /api/records/{id}

Read a record envelope and content.

## PATCH /api/records/{id}

Conditionally update a record with expected revision.
