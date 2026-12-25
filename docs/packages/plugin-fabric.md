---
title: Plugin Fabric packages
description: Reference guide for @multyverz/plugin-core, @multyverz/plugin-sdk, @multyverz/plugin-server, and @multyverz/plugin-cli.
section: packages
order: 2
---

The **Multyverz Plugin Fabric** provides the host bridge, guest iframe SDK, standalone registry server, and developer CLI for building and previewing interactive stage applications.

## 1. `@multyverz/plugin-sdk` (`1.0.1`)

Runs inside a sandboxed plugin `<iframe>` and communicates with the host window exclusively over `_multyverz: true` `window.postMessage` envelopes. Zero runtime dependencies.

```ts
import MultyverzPlugin from '@multyverz/plugin-sdk'

const plugin = await MultyverzPlugin.init()
const self = await plugin.room.getPeer()
const store = await plugin.stores.populate('canvas')

store.subscribe('cursor', (pos) => console.log('Peer cursor:', pos))
store.set('cursor', { x: 120, y: 80, by: self?.id })
```

### Core capabilities
* **Lifecycle & metadata:** `MultyverzPlugin.init({ pluginId? })`, `plugin.id`, `plugin.meetingId`, `plugin.enabledBy`, `plugin.getPluginData()`.
* **Room & presence (`plugin.room`):** `getID()`, `getName()`, `getPeers()`, `getPeer(id?)`, `sendChatMessage(msg)`, `emitEvent(name, data)`, and `on('peerJoined' | 'peerLeft' | 'newChatMessage', cb)`.
* **Reactive stores (`plugin.stores`):** `await plugin.stores.populate(name)` returns a `Store` supporting `get`, `set`, `getAll`, `delete`, `clear`, `subscribe(key, cb)`, and `subscribeAll(cb)`.
* **Reserved events (`RESERVED_EVENTS`):** `'ready'`, `'enabled'`, `'closed'`, `'dyteStateUpdate'`, `'toggleViewMode'`.

---

## 2. `@multyverz/plugin-core` (`1.0.6`)

Runs in the **host window** to load plugin definitions from a registry, mount `W3PostMessageBridge` instances onto `HTMLIFrameElement` views, and replicate `StoreSyncManager` mutations across local views and remote participants.

```ts
import { patchMeeting } from '@multyverz/plugin-core'

await patchMeeting(meeting, {
  serverURL: 'https://plugins.example.com',
  apiKey: orgScopedBearerToken,
  orgId: 'org-merced-manor',
  devMode: false,
})
```

### Key exports
* `patchMeeting(meeting, config)` and `initWithPlugins(rtkInitOptions, config)`
* `PluginList` (`meeting.plugins.all` and `meeting.plugins.active`)
* `createW3PluginObject` (`activate`, `deactivate`, `activateForSelf`, `deactivateForSelf`, `addPluginView`, `removePluginView`, `sendData`)
* `W3PostMessageBridge` and `StoreSyncManager`

---

## 3. `@multyverz/plugin-server` (`1.1.3`)

Self-hosted Express registry and asset server (`createApp()`) for custom Plugin Fabric deployments and local integration testing.

* **Authentication:** Hashes `Authorization: Bearer <key>` with `SHA-256` against the `api_keys` table and isolates records by `orgId`.
* **Routes:** `GET /health`, `GET /v2/plugins/user`, `GET /v2/plugins/:id`, `POST /v2/plugins`, `PUT /v2/plugins/:id`, `DELETE /v2/plugins/:id`, `POST /v2/plugins/:id/publish` (multipart bundle upload or self-hosted metadata update), `POST /v2/plugins/:id/presets/:presetId`, `POST /v2/plugins/:id/dev`, and `GET /assets/*`.
* **Storage adapters:** `LocalStorageAdapter` (`STORAGE_ADAPTER=local`) and `S3StorageAdapter` (`STORAGE_ADAPTER=s3` or `r2`).

---

## 4. `@multyverz/plugin-cli` (`1.1.0`)

Unified developer CLI (`plugin-cli` / `multyverz-plugin`):

```bash
# Scaffold an authoritative multiplayer project
npx @multyverz/plugin-cli create arena-duel --template mp-realtime-arena-v1

# Launch 4-seat 20 Hz QuickJS split preview with deterministic replay inspector
npx @multyverz/plugin-cli dev --seats 4 --port 5173

# Compile and hash dist/index.html, dist/rules.bundle.mjs, and dist/multiplayer.manifest.json
npx @multyverz/plugin-cli build
```

Also includes `publish`, `list`, `delete <plugin-id>`, `init-server --dir <path>`, and `config set/get` for `@multyverz/plugin-server` workflows.
