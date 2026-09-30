---
id: "add-aps-simulation-to-service"
type: "tutorial"
title: "Add APS simulation to a service or connector"
summary: "Declare capabilities.simulation, ship pack.simulation.json assets, and wire Studio simulation mode — always via @x12i/api-simulator, never a private mock server."
audiences: ["developers"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Add APS simulation to a service or connector

Declare capabilities.simulation, ship pack.simulation.json assets, and wire Studio simulation mode — always via @x12i/api-simulator, never a private mock server.

## 1. Set capabilities.simulation: true on defineConnector

Same connector code must run against an APS baseUrl when Studio simulation is ON (MX-CF-FR-019).

## 2. Ship pack simulation assets

Add simulation/pack.simulation.json + data/ in your pack (see memorix-opx-pack/simulation and memorix-knowx-pack/simulation). Do not invent a private mock HTTP server.

## 3. Host via APS package-sim (blocked until APS-CF-CR-005)

Long-lived Studio host + health.simulation contract are APS-CF-FR-010/011. Until published, list blockedOn — do not workaround.

## 4. Toggle Simulation in Studio scope bar



## 5. Confirm catalog and health


