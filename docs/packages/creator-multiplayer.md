---
title: Creator Multiplayer SDKs
description: Build zero-trust authoritative multiplayer games using @multyverz/multiplayer-protocol, @multyverz/multiplayer-rules-sdk, and @multyverz/multiplayer-plugin-adapter.
section: packages
order: 3
---

The **Multyverz Creator Multiplayer Platform (`MVZ-CREATOR-MP-v1`)** ([`github.com/multyverz/packages`](https://github.com/multyverz/packages)) lets any parcel creator ship an authoritative multiplayer game without deploying servers, managing WebSockets, or trusting client browsers with hidden game state.

* **Registry status:** `multyverz.multiplayer/{multiplayer-protocol,multiplayer-rules-sdk,multiplayer-plugin-adapter}` are currently live on Bit Cloud at `1.0.1` and staged at **`1.0.2`** for synchronized npm and Bit Cloud publication.

Every creator multiplayer release builds (`plugin-cli build`) **three verified files** in `dist/`, with the two runtime artifacts attested together by `dist/multiplayer.manifest.json` and Forge Gauntlet (`G-MP-01` through `G-MP-06`):
1. **`dist/rules.bundle.mjs`** (`<= 512 KiB`, `<= 128 KiB` gzipped): Pure synchronous deterministic game rules executed inside an isolated **QuickJS-WASM** VM on the Multyverz authoritative `CreatorMatchRoom` cluster (`16 MiB` heap cap, `2 ms` CPU cap per call).
2. **`dist/index.html`** (`<= 32 KiB` inline Studio profile, enforced by `plugin-cli build`): Sandboxed browser UI (`sandbox="allow-scripts"`, locked inline `default-src 'none'` CSP, zero network globals) communicating strictly through `MultiplayerHostBridge` via `_multyverz` `postMessage`.
3. **`dist/multiplayer.manifest.json`**: Records `schemaVersion` (`1`), `pluginId`, `name`, `version`, `profile`, project-declared `capabilities` (including `"multiplayer.room.match"`, plus optional `"multiplayer.persistence.scores"`), `clientSha256` (SHA-256 of `dist/index.html`), and `rulesSha256` (SHA-256 of `dist/rules.bundle.mjs`).

## 1. Multiplayer profiles & hard limits (`@multyverz/multiplayer-protocol`)

| Profile ID | Mode | Max Players | Max Intents / Sec | Allowed `tickHz` |
| --- | --- | --- | --- | --- |
| `mp-turn-table-v1` | `'turn_based'` | `8` | `5` | `[0, 1]` |
| `mp-realtime-arena-v1` | `'realtime_tick'` | `16` | `20` | `[10, 20]` |
| `mp-social-stage-v1` | `'turn_based'` | `32` | `8` | `[0, 1, 5]` |

### Enforced safety invariants
* **Non-wagering free-play boundary:** Creator rules have zero access to `VLT`, `UPX`, or wallet balances.
* **Token-only player intents (`SAFE_INTENT_TOKEN_RE`):** Every object key and string value inside `TIntent` must match `/^[A-Za-z0-9_.:-]{1,48}$/`. Unmoderated freeform text chat is blocked at ingress (`'freeform_chat_string_forbidden'`); spatial voice chat runs over Sentinel-governed host audio channels outside plugin code.
* **Payload caps:** `64 KiB` room state `TState`, `32 KiB` viewer projection `TPlayerView`, `4 KiB` intent JSON (`<= 8` depth, `<= 128` array items, `<= 32` keys per object).

---

## 2. Authoring & fuzz-testing rules (`@multyverz/multiplayer-rules-sdk`)

Use `defineMultiplayerRules<TState, TIntent, TPlayerView>()` to define synchronous transitions:

* `initRoom(ctx)`: Initialize state using `ctx.rng` (`nextInt(maxExclusive)`, `nextUint32()`, `nextFloat01()`, `shuffle(items)`). Note `nextInt(1)` returns `0` without consuming a draw.
* `onPlayerJoin(state, player, ctx)` and `onPlayerLeave(state, playerId, ctx)`: Manage seat roster.
* `onPlayerIntent(state, playerId, intent, ctx)`: Validate and apply a player action.
* `onTick?(state, dtMs, ctx)`: Advance fixed-rate simulation when `tickHz > 0`.
* `projectForViewer?(state, viewerPlayerId)`: Redact opponent hands, hidden answers, undealt decks, or opponent combat input queues (`viewerPlayerId === null` represents a spectator). **Important:** If `projectForViewer` is omitted, the full `TState` snapshot is sent to every connected viewer, so any game with private state MUST implement `projectForViewer`.

### Pre-flight verification with `simulateMultiplayerMatch`

`LocalMatchEngine` wraps `initRoom`, reducers, and `projectForViewer` inside `withSandboxGlobals` (`33` hidden ambient globals + poisoned `Math.random`, functioning as a local determinism harness) and enforces a `1,000 ms` fixed-window per-player intent budget. `simulateMultiplayerMatch` fuzzes your rules with `16` hostile payloads (injected probabilistically on `1` in `12` bot turns when `hostileIntents` is enabled), checks caller-declared `secretsFor(state, viewerId)` strings across every seat and spectator view, and verifies deterministic `replayMatch` equivalence (`cyrb53` state/message digests). Note that `engine.getLog()` and `SimulationResult` include `serverSeedHex` for local audit/replay and must never be exposed during a live match:

```ts
import { simulateMultiplayerMatch } from '@multyverz/multiplayer-rules-sdk'

const report = simulateMultiplayerMatch({
  rules,
  seed: 'test-seed-1',
  players: 4,
  steps: 250,
  bot: (view, { rng }) => ({ action: 'move', dir: rng.nextInt(4) }),
  secretsFor: (state, viewerId) => getHiddenSecretsFor(state, viewerId),
  invariant: (state) => assertValidBoard(state),
})
```

---

## 3. Sandboxed browser client (`@multyverz/multiplayer-plugin-adapter`)

Inside your `index.html` client bundle, `createMultiplayerPluginClient<TView, TIntent>()` handles `PLUGIN_READY` retries (stopping cleanly on `PLUGIN_INIT` or room close), runtime validation of host envelopes, room join/rejoin (`'superseded'` safe transition), client-side intent validation and rate-limiting, monotonic `seq` / `ackSeq` tracking, shallow-frozen `getState()` snapshots, and post-match `MVZ-PFG-v1` server-seed commitment verification (populated whenever both `fairnessCommitmentHex` and `fairnessReveal` are present):

```ts
import { createMultiplayerPluginClient } from '@multyverz/multiplayer-plugin-adapter'

const client = createMultiplayerPluginClient<GameView, GameIntent>()

client.subscribe((state) => {
  if (state.status === 'playing' && state.view) render(state.view, state.peers)
  if (state.status === 'closed' && state.fairness) {
    console.log('Seed commitment verified:', state.fairness.verified)
  }
})

await client.join()
client.send({ action: 'play_card', card: 'S-A' })
```
