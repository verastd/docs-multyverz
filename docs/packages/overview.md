---
title: Official @multyverz packages & Bit.dev catalog
description: Complete inventory of published @multyverz/* npm packages and Bit Cloud components for building plugins, authoritative multiplayer games, provably fair verifiers, and 60 Hz combat simulations.
section: packages
order: 1
---

Multyverz publishes its shared TypeScript SDKs, wire contracts, deterministic simulation engines, and developer tooling across **npm** (`@multyverz/*` on `registry.npmjs.org`) and **Bit Cloud** (`https://bit.cloud/multyverz`).

Every isomorphic protocol, fairness, and simulation component is also pinned as a content-addressed `.tgz` tarball inside the host repository so builds and verification workers never depend on external registry uptime.

## Published package & component matrix

| npm Package | Version | Bit Cloud Component | Runtime Deps | Primary Use Case |
| --- | --- | --- | --- | --- |
| `@multyverz/plugin-core` | `1.0.6` | npm only | `eventemitter3` | Host-side plugin registry loader, `_multyverz` `postMessage` bridge, and `StoreSyncManager` |
| `@multyverz/plugin-sdk` | `1.0.1` | npm only | `0` | Guest iframe SDK for collaborative room apps, peer presence, and reactive key-value stores |
| `@multyverz/plugin-server` | `1.1.3` | npm only | Express + S3/Convex | Self-hosted plugin registry and static bundle server (`createApp()`) |
| `@multyverz/plugin-cli` | `1.1.0` | npm only | QuickJS + `esbuild` | Scaffolder, `20 Hz` 4-seat QuickJS split preview, replay inspector, and dual-artifact builder |
| `@multyverz/multiplayer-protocol` | `1.0.0` | `multyverz.multiplayer/multiplayer-protocol` | `0` | `MVZ-CREATOR-MP-v1` wire schemas, profile ceilings, hostile-intent validator, and `./fairness` RNG |
| `@multyverz/multiplayer-rules-sdk` | `1.0.0` | `multyverz.multiplayer/multiplayer-rules-sdk` | `@multyverz/multiplayer-protocol` | `defineMultiplayerRules`, sandbox globals harness, `simulateMultiplayerMatch` fuzzer, and `replayMatch` |
| `@multyverz/multiplayer-plugin-adapter` | `1.0.0` | `multyverz.multiplayer/multiplayer-plugin-adapter` | `@multyverz/multiplayer-protocol` | Zero-network `sandbox="allow-scripts"` iframe client (`createMultiplayerPluginClient`) |
| `@multyverz/fair-randomness` | `1.0.1` | `multyverz.fairness/fair-randomness` | `@noble/curves` | `MVZ-PFG-v1` RFC 8785 canonical JSON, `HMAC-SHA256` rejection sampler, `drand` checks, and `verifySettlementReceipt` |
| `@multyverz/combat` | `1.0.0` | `multyverz.combat/combat` | `0` | Deterministic `60 Hz` two-fighter simulation, 5-point `skeletalContact`, rollback `createHistory`, and `projectState` |

## Choosing the right stack

1. **Collaborative stage tools (whiteboards, shared media controls, polls):**
   Use [`@multyverz/plugin-sdk`](/docs/packages/plugin-fabric) inside the guest iframe and [`@multyverz/plugin-core`](/docs/packages/plugin-fabric) in custom host apps.
2. **Competitive or hidden-information multiplayer games (cards, arenas, trivia):**
   Scaffold with `npx @multyverz/plugin-cli create my-game --template mp-turn-table-v1`, write pure QuickJS-WASM rules with [`@multyverz/multiplayer-rules-sdk`](/docs/packages/creator-multiplayer), and connect your offline iframe UI via [`@multyverz/multiplayer-plugin-adapter`](/docs/packages/creator-multiplayer).
3. **1v1 striking, sports collisions, and provably fair audits:**
   Embed [`@multyverz/combat`](/docs/packages/fairness-and-combat) inside your `20 Hz` `mp-realtime-arena-v1` rules module (`3 x 60 Hz` sub-steps per room tick), and verify signed `VLT` round receipts with [`@multyverz/fair-randomness`](/docs/packages/fairness-and-combat).

## Installing from npm or Bit Cloud

All `@multyverz/*` packages install directly from the public npm registry with no special configuration:

```bash
npm install @multyverz/multiplayer-rules-sdk @multyverz/multiplayer-plugin-adapter
```

To import individual components directly into a Bit workspace or resolve through Bit Cloud's node registry (`https://node-registry.bit.cloud`):

```bash
bit import multyverz.multiplayer/multiplayer-protocol
bit import multyverz.fairness/fair-randomness
bit import multyverz.combat/combat
```
