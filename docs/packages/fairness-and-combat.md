---
title: Provable Fairness & 60 Hz Combat
description: Cryptographic round verification with @multyverz/fair-randomness (MVZ-PFG-v1) and deterministic 1v1 simulation with @multyverz/combat.
section: packages
order: 4
---

Multyverz maintains two specialized deterministic math packages in [`github.com/multyverz/packages`](https://github.com/multyverz/packages) targeting both **npm** and **Bit Cloud**: `@multyverz/fair-randomness` for cryptographic RNG and settlement auditing, and `@multyverz/combat` for frame-exact `60 Hz` fighting and sports collisions.

## 1. `@multyverz/fair-randomness` (Live Bit `1.0.1`, Staged npm + Bit `1.0.2`)

* **Bit Cloud:** `multyverz.fairness/fair-randomness` (`1.0.1` currently live; `1.0.2` staged for unified npm + Bit release)
* **Runtime Dependencies:** `@noble/curves` (`1.9.1`, used via `@noble/curves/bls12-381` for threshold `BLS12-381` `drand` signature checks; Ed25519, `SHA-256`, and `HMAC-SHA256` use native WebCrypto and pure TypeScript)
* **License:** `Apache-2.0`

Implements the **Multyverz Provably Fair & Anti-Cheat Gaming Standard (`MVZ-PFG-v1`)** across managed table/slot games (`mvz-pfg-v1`, `mvz-pfg-managed-commit-v1`, `mvz-pfg-managed-drand-v1`) and offline receipt verifiers:

* **Canonical JSON & Domain-Separated Ed25519 Preimages:** `canonicalizeJson` (deterministic RFC 8785 / JCS subset sorting keys in UTF-16 code-unit order and normalizing `-0` to `'0'`) and `formatFairnessSigningPayload` returning the UTF-8 string `MVZ-FAIRNESS-SIG-v1|${domain}|${canonicalJson}` across `FairnessSignatureDomain` (`'commitment' | 'accepted-action' | 'settlement-receipt' | 'audit-checkpoint'`).
* **Counter-Mode `HMAC-SHA256` Stream (`createFairByteStream`):** Formats `baseMessage = "${gameId}|${venueId}|${installationId}|r:${roundNumber}|${combinedClientSeed}|${beaconTag}"`, derives 32-byte counter blocks via `HMAC-SHA256(key = utf8(serverSeed), message = utf8("${baseMessage}|ctr:${counter}"))`, maps uniform integer draws via strict 32-bit rejection sampling (`nextUniformInt(maxExclusive, tag?)`, `shuffleInPlace(items)`), and provides a deterministic 4-sample Irwin-Hall normal approximation (`nextGaussianApprox()` computing `(u0 + u1 + u2 + u3 - 2.0) * sqrt(3)`).
* **Independent `BLS12-381` League of Entropy `drand` Quicknet Verification:** `selectFutureDrandQuicknetRound(acceptCutoffMs, futureRoundOffsetPeriods = 1)` (selecting the `k`-th pulse strictly after `acceptCutoffMs`, with `(k - 1) * 3,000 ms < emissionMs - acceptCutoffMs <= k * 3,000 ms`), `drandQuicknetRoundUnixMs`, and `verifyQuicknetPulse` pinned to quicknet chain `52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971`.
* **Zero-Trust Receipt & Audit Chain Verification:** `verifySettlementReceipt({ receipt, rulesArtifact, evaluator, verificationKeys })` and `verifyAuditChain(entries)` run identically in browsers and Node.js with zero private keys shipped anywhere in the package.

---

## 2. `@multyverz/combat` (Staged npm + Bit `1.0.0`)

* **Bit Cloud:** `multyverz.combat/combat` (staged initial `1.0.0` release for npm and Bit Cloud)
* **Runtime Dependencies:** `0`
* **License:** `Apache-2.0`

Fixed-step `60 Hz` two-fighter simulation engine with integer-millimetre spacing, 5-point skeletal capsule/sphere collision sweeps, rollback history, and anti-cheat input-queue redaction:

```ts
import { cloneState, createCombat, createHistory, projectState, skeletalContact } from '@multyverz/combat'

const engine = createCombat({ contact: skeletalContact(boneTracks) })
const history = createHistory(engine, engine.start(), 12)

const next = history.advance([{ attack: 'jab', move: 1 }, { block: true }])
const snapshotCopy = cloneState(next)
const viewer0State = projectState(snapshotCopy, 0)
```

### Key features
* **Zero Ambient Authority & Zero-Per-Tick-Allocation Skeletal Sweep:** Uses zero wall clocks, zero `Math.random()`, zero `structuredClone` (`cloneState` uses explicit plain-object spreads), and zero temporary array allocations during `skeletalContact` `detect()` sweeps (pure scalar squared-distance IEEE-754 arithmetic over pose tracks copied and frozen once at construction). Verified bit-identical between V8 and a `16 MiB` `QuickJS-WASM` isolate in `test/quickjs.test.mjs` (`npm test`) and timed in `examples/benchmark.mjs` (`npm run bench`).
* **Upfront Skeletal Validation & Pose `0` Entry Sweep:** `skeletalContact(tracks, { headRadius?, bodyRadius? })` deep-copies and freezes bone coordinates (`[leadFist, rearFist, head, chest, hips]`), sweeps Pose `0 -> 1` on fast `first: 1` strikes, and validates `guardFrames` and `move.duration` track lengths when `createCombat()` initializes.
* **Per-Viewer Queue Privacy (`projectState`):** `projectState(state, viewerSide)` scrubs `queue: ''` and `buffer: 0` from non-viewer actors (`0`, `1`, or `null` for spectators) so opponents cannot inspect buffered 11-tick reversals early.
