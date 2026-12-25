---
title: Official @multyverz packages & Bit.dev catalog
description: Complete inventory of @multyverz/* npm packages and Bit Cloud components in github.com/multyverz/packages for building plugins, authoritative multiplayer games, provably fair verifiers, and 60 Hz combat simulations.
section: packages
order: 1
---

Multyverz maintains all nine public TypeScript SDKs, wire contracts, deterministic simulation engines, and developer CLI tools in the official [`github.com/multyverz/packages`](https://github.com/multyverz/packages) monorepo and distributes them across **npm** (`@multyverz/*` on `registry.npmjs.org`) and **Bit Cloud** (`https://bit.cloud/multyverz`).

Every isomorphic protocol and fairness package consumed by the Multyverz world host is also pinned as a content-addressed `.tgz` tarball so production builds and verification workers never depend on external registry uptime.

## Package & component release matrix

The table below distinguishes currently live registry versions from the unified staged release audited in [`multyverz/packages`](https://github.com/multyverz/packages):

| npm Package | Live npm | Staged npm | Live Bit Cloud | Staged Bit Cloud | Runtime Deps |
| --- | --- | --- | --- | --- | --- |
| `@multyverz/plugin-core` | `1.0.5` | `1.0.6` | npm only | npm only | `eventemitter3` (+ 1 optional host-meeting peer) |
| `@multyverz/plugin-sdk` | `1.0.0` | `1.0.1` | npm only | npm only | `0` |
| `@multyverz/plugin-server` | `1.1.2` | `1.1.3` | npm only | npm only | Express + S3/local + Convex |
| `@multyverz/plugin-cli` | `1.0.1` | `1.1.0` | npm only | npm only | QuickJS-WASM + `esbuild` + workspace SDKs |
| `@multyverz/multiplayer-protocol` | pending initial publish | `1.0.2` | `1.0.1` | `1.0.2` (`multyverz.multiplayer/multiplayer-protocol`) | `0` |
| `@multyverz/multiplayer-rules-sdk` | pending initial publish | `1.0.2` | `1.0.1` | `1.0.2` (`multyverz.multiplayer/multiplayer-rules-sdk`) | `@multyverz/multiplayer-protocol` |
| `@multyverz/multiplayer-plugin-adapter` | pending initial publish | `1.0.2` | `1.0.1` | `1.0.2` (`multyverz.multiplayer/multiplayer-plugin-adapter`) | `@multyverz/multiplayer-protocol` |
| `@multyverz/fair-randomness` | pending initial publish | `1.0.2` | `1.0.1` | `1.0.2` (`multyverz.fairness/fair-randomness`) | `@noble/curves` (`bls12-381`) |
| `@multyverz/combat` | pending initial publish | `1.0.0` | pending initial export | `1.0.0` (`multyverz.combat/combat`) | `0` |

## Choosing the right stack

1. **Collaborative stage tools (whiteboards, shared media controls, polls):**
   Use [`@multyverz/plugin-sdk`](/docs/packages/plugin-fabric) inside the guest iframe and [`@multyverz/plugin-core`](/docs/packages/plugin-fabric) in custom host apps.
2. **Competitive or hidden-information multiplayer games (cards, arenas, trivia):**
   Scaffold with `npx @multyverz/plugin-cli create my-game --template mp-turn-table-v1`, write pure QuickJS-WASM rules with [`@multyverz/multiplayer-rules-sdk`](/docs/packages/creator-multiplayer), and connect your offline iframe UI via [`@multyverz/multiplayer-plugin-adapter`](/docs/packages/creator-multiplayer).
3. **1v1 striking, sports collisions, and provably fair audits:**
   Embed [`@multyverz/combat`](/docs/packages/fairness-and-combat) inside your `20 Hz` `mp-realtime-arena-v1` rules module (`3 x 60 Hz` sub-steps per room tick), and verify signed `VLT` round receipts with [`@multyverz/fair-randomness`](/docs/packages/fairness-and-combat).

## Installing from npm or Bit Cloud

Published `@multyverz/*` packages install directly from the public npm registry:

```bash
npm install @multyverz/plugin-sdk @multyverz/plugin-core
# After the staged 1.0.2 / 1.0.0 unified release publishes to npm:
npm install @multyverz/multiplayer-rules-sdk @multyverz/multiplayer-plugin-adapter @multyverz/fair-randomness @multyverz/combat
```

Bit Cloud components (`multyverz.multiplayer/*` and `multyverz.fairness/fair-randomness` live at `1.0.1`, staged at `1.0.2` alongside `multyverz.combat/combat@1.0.0`) can also be imported into a Bit workspace or installed via `https://node-registry.bit.cloud`:

```bash
bit import multyverz.multiplayer/multiplayer-protocol
bit import multyverz.fairness/fair-randomness
```
