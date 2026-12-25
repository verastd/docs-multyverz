---
title: Provable Fairness & 60 Hz Combat
description: Cryptographic round verification with @multyverz/fair-randomness (MVZ-PFG-v1) and deterministic 1v1 simulation with @multyverz/combat.
section: packages
order: 4
---

Multyverz provides two specialized deterministic math packages published to both **npm** and **Bit Cloud**: `@multyverz/fair-randomness` for cryptographic RNG and settlement auditing, and `@multyverz/combat` for frame-exact `60 Hz` fighting and sports collisions.

## 1. `@multyverz/fair-randomness` (`1.0.1`)

* **Bit Cloud:** `multyverz.fairness/fair-randomness`
* **License:** `Apache-2.0`

Implements the **Multyverz Provably Fair & Anti-Cheat Gaming Standard (`MVZ-PFG-v1`)** across managed table/slot games (`mvz-pfg-v1`, `mvz-pfg-managed-commit-v1`, `mvz-pfg-managed-drand-v1`) and offline receipt verifiers:

* **Canonical JSON & Domain-Separated Ed25519 Preimages:** `canonicalizeJson` (RFC 8785 subset) and `formatFairnessSigningPayload` (`MVZ-FAIRNESS-SIG-v1|${domain}|${canonicalJson}`).
* **Counter-Mode `HMAC-SHA256` Stream (`createFairByteStream`):** Derives 32-byte blocks over `${gameId}|${venueId}|${installationId}|r:${roundNumber}|${combinedClientSeed}|${beaconTag}:${counter}` and maps `uint32` draws via strict 32-bit rejection sampling (`nextUniformInt(maxExclusive, tag?)`, `shuffleInPlace(items)`), guaranteeing zero modulo bias.
* **Independent `BLS12-381` League of Entropy `drand` Quicknet Verification:** `selectFutureDrandQuicknetRound`, `drandQuicknetRoundUnixMs`, and `verifyQuicknetPulse` pinned to quicknet chain `52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971`.
* **Zero-Trust Receipt & Audit Chain Verification:** `verifySettlementReceipt({ receipt, rulesArtifact, evaluator, verificationKeys })` and `verifyAuditChain(entries)` run identically in browsers and Node.js.

---

## 2. `@multyverz/combat` (`1.0.0`)

* **Bit Cloud:** `multyverz.combat/combat`
* **Runtime Dependencies:** `0`
* **License:** `Apache-2.0`

Fixed-step `60 Hz` two-fighter simulation engine with integer-millimetre spacing, 5-point skeletal capsule/sphere collision sweeps, rollback history, and anti-cheat input-queue redaction:

```ts
import { createCombat, createHistory, projectState, skeletalContact } from '@multyverz/combat'

const engine = createCombat({ contact: skeletalContact(boneTracks) })
const history = createHistory(engine, engine.start(), 12)

const next = history.advance([{ attack: 'jab', move: 1 }, { block: true }])
const viewer0State = projectState(next, 0)
```

### Key features
* **QuickJS-WASM & Forge Gauntlet `G-MP-01` Ready:** Uses zero wall clocks, zero `Math.random()`, zero `structuredClone`, and zero `Math.hypot` calls (scalar squared-distance IEEE-754 arithmetic only). Runs `3 x 60 Hz` sub-steps inside a `20 Hz` `CreatorMatchRoom` tick in `~0.36 ms`.
* **Upfront Skeletal Validation & Pose `0` Entry Sweep:** `skeletalContact(tracks, radii)` deep-freezes bone coordinates (`[leadFist, rearFist, head, chest, hips]`), sweeps Pose `0 -> 1` on fast `first: 1` strikes, and validates `guardFrames` and `move.duration` track lengths when `createCombat()` initializes.
* **Per-Viewer Queue Privacy (`projectState`):** `projectState(state, viewerSide)` scrubs `queue: ''` and `buffer: 0` from non-viewer actors (`0`, `1`, or `null` for spectators) so opponents cannot inspect buffered 11-tick reversals early.
