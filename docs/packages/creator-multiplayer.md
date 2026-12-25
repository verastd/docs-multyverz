---
title: Creator Multiplayer SDKs
description: Build zero-trust authoritative multiplayer games using @multyverz/multiplayer-protocol, @multyverz/multiplayer-rules-sdk, and @multyverz/multiplayer-plugin-adapter.
section: packages
order: 3
---

The **Multyverz Creator Multiplayer Platform (`MVZ-CREATOR-MP-v1`)** lets any parcel creator ship an authoritative multiplayer game without deploying servers, managing WebSockets, or trusting client browsers with hidden game state.

Every creator multiplayer release compiles into **two content-addressed artifacts** attested together by Forge Gauntlet (`G-MP-01` through `G-MP-06`):
1. **`dist/rules.bundle.mjs`** (`<= 512 KiB`): Pure synchronous deterministic game rules executed inside an isolated **QuickJS-WASM** VM on the Multyverz Colyseus `CreatorMatchRoom` cluster (`16 MiB` heap cap, `2 ms` CPU cap per call).
2. **`dist/index.html`** (`<= 32 KiB` inline Studio profile): Sandboxed browser UI (`sandbox="allow-scripts"`, `default-src 'none'` CSP) with zero direct network access, communicating strictly through `MultiplayerHostBridge` via `_multyverz` `postMessage`.

## 1. Multiplayer profiles & hard limits (`@multyverz/multiplayer-protocol`)

| Profile ID | Mode | Max Players | Max Intents / Sec | Allowed `tickHz` |
| --- | --- | --- | --- | --- |
| `mp-turn-table-v1` | `'turn_based'` | `8` | `5` | `[0, 1]` |
| `mp-realtime-arena-v1` | `'realtime_tick'` | `16` | `20` | `[10, 20]` |
| `mp-social-stage-v1` | `'turn_based'` | `32` | `8` | `[0, 1, 5]` |

### Enforced safety invariants
* **Non-wagering free-play boundary:** Creator rules have zero access to `VLT`, `UPX`, or wallet balances.
* **Token-only player intents (`SAFE_INTENT_TOKEN_RE`):** Every object key and string value inside `TIntent` must match `/^[A-Za-z0-9_.:-]{1,48}$/`. Unmoderated freeform text chat is blocked at ingress (`'freeform_chat_string_forbidden'`); voice chat runs over Sentinel-governed LiveKit proximity rooms.
* **Payload caps:** `64 KiB` room state `TState`, `32 KiB` viewer projection `TPlayerView`, `4 KiB` intent JSON (`<= 8` depth, `<= 128` array items, `<= 32` keys per object).

---

## 2. Authoring & fuzz-testing rules (`@multyverz/multiplayer-rules-sdk`)

Use `defineMultiplayerRules<TState, TIntent, TPlayerView>()` to define synchronous transitions:

* `initRoom(ctx)`: Initialize state using `ctx.rng` (`nextInt(maxExclusive)`, `nextUint32()`, `nextFloat01()`, `shuffle(items)`).
* `onPlayerJoin(state, player, ctx)` and `onPlayerLeave(state, playerId, ctx)`: Manage seat roster.
* `onPlayerIntent(state, playerId, intent, ctx)`: Validate and apply a player action.
* `onTick?(state, dtMs, ctx)`: Advance fixed-rate simulation when `tickHz > 0`.
* `projectForViewer?(state, viewerPlayerId)`: Redact opponent hands, hidden answers, undealt decks, or opponent combat input queues (`viewerPlayerId === null` represents a spectator).

### Pre-flight verification with `simulateMultiplayerMatch`

Before submitting to Forge Creator Studio, run `simulateMultiplayerMatch` in Vitest to fuzz your rules with adversarial intents (`__proto__`, `NaN`, `Infinity`, prose strings), prove zero secret leakage across all seats and spectators, and verify 100% deterministic `replayMatch` equivalence:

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

Inside your `index.html` client bundle, `createMultiplayerPluginClient<TView, TIntent>()` handles the `PLUGIN_READY` / `PLUGIN_INIT` handshake, room join, client-side intent validation and rate-limiting, monotonic `seq` / `ackSeq` tracking, and post-match `MVZ-PFG-v1` server-seed commitment verification:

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
