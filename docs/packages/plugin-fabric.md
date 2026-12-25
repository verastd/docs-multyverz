---
title: Plugin Fabric packages
description: Reference guide for @multyverz/plugin-core, @multyverz/plugin-sdk, @multyverz/plugin-server, and @multyverz/plugin-cli.
section: packages
order: 2
---

The **Multyverz Plugin Fabric** ([`github.com/multyverz/packages`](https://github.com/multyverz/packages)) provides the host bridge, guest iframe SDK, standalone registry server, and developer CLI for building and previewing interactive stage applications.

## 1. `@multyverz/plugin-sdk` (Live npm `1.0.0`, Staged `1.0.1`)

Runs inside a sandboxed plugin `<iframe>` and communicates with the host window exclusively over `_multyverz: true` `window.postMessage` envelopes validated against `window.parent`, captured `hostOrigin`, `pluginId`, and `viewId`. Zero runtime dependencies.

```ts
import MultyverzPlugin from '@multyverz/plugin-sdk'

const plugin = await MultyverzPlugin.init()
const self = await plugin.room.getPeer()
const store = await plugin.stores.populate('canvas')

store.subscribe('cursor', (pos) => console.log('Peer cursor:', pos))
store.set('cursor', { x: 120, y: 80, by: self?.id })
```

### Core capabilities
* **Lifecycle & metadata:** `MultyverzPlugin.init({ pluginId?, timeoutMs? })` (detects `pluginId`, `plugin_id`, or `id` query parameters before `window.name` and retries `PLUGIN_READY` every `250 ms` until `PLUGIN_INIT`), `plugin.id`, `plugin.meetingId`, `plugin.enabledBy`, `plugin.getPluginData()`.
* **Room & presence (`plugin.room`):** `getID()`, `getName()`, `getPeers()`, `getPeer(id?)`, `sendChatMessage(msg)`, `emitEvent(name, data, peerIds?)`, and `on('peerJoined' | 'peerLeft' | 'newChatMessage', cb)`.
* **Reactive stores (`plugin.stores`):** `await plugin.stores.populate(name)` returns a `Store` supporting `get`, `set`, `getAll`, `delete`, `clear`, `subscribe(key, cb)`, and `subscribeAll(cb)` (true key removal on `delete`/`clear`).

---

## 2. `@multyverz/plugin-core` (Live npm `1.0.5`, Staged `1.0.6`)

Runs in the **host window** to load plugin definitions from a registry, mount origin-checked `W3PostMessageBridge` instances onto `HTMLIFrameElement` views, and replicate `StoreSyncManager` mutations across local views and remote participants.

* **Dependencies:** `eventemitter3` (`^5.0.1`), plus one optional host-meeting client peer listed in `peerDependencies` (`optional: true`) that is dynamically imported only when `initWithPlugins()` is called (`patchMeeting()` and `fetchPluginsFromServer()` do not load it).
* **Credential hygiene:** Never embed an organization-wide registry secret key in browser bundles; pass a short-lived session token minted by your backend.

```ts
import { patchMeeting } from '@multyverz/plugin-core'

const sessionToken = await fetch('/api/plugins/session-token').then((r) => r.text())

await patchMeeting(meeting, {
  serverURL: 'https://plugins.example.com',
  apiKey: sessionToken,
  orgId: 'org-merced-manor',
  devMode: false,
})
```

### Key exports
* `patchMeeting(meeting, config)`, `initWithPlugins(initOptions, config)`, and `fetchPluginsFromServer(config)` (sends `X-Org-Id` and degrades cleanly on malformed responses)
* `PluginList` (`meeting.plugins.all` and `meeting.plugins.active`)
* `createW3PluginObject` (`activate`, `deactivate`, `activateForSelf`, `deactivateForSelf`, `addPluginView`, `removePluginView`, `sendData`)
* `W3PostMessageBridge` and `StoreSyncManager`

---

## 3. `@multyverz/plugin-server` (Live npm `1.1.2`, Staged `1.1.3`)

Self-hosted Express registry and asset server (`createApp()`) backed by Convex metadata functions (`convex/`) and `LocalStorageAdapter` or `S3StorageAdapter`.

* **Required environment variables:** `CONVEX_URL` and `CONVEX_SERVER_SECRET` (authenticates every Express-to-Convex database call so Convex functions cannot be invoked unauthenticated), plus optional `API_KEY_SECRET` (admin/dev auth), `STORAGE_ADAPTER` (`local` | `s3`), and S3 bucket credentials.
* **Tenant isolation & path safety:** Hashes `Authorization: Bearer <key>` with `SHA-256` against `api_keys` and enforces object-level `plugin.org_id === req.orgId` authorization across every `/v2/plugins/:id*` route (`GET`, `PUT`, `DELETE`, `publish`, `presets`, `dev`). `GET /v2/plugins/user` returns all owned plugins (published and drafts, with optional `?published=true|false` filter). Storage adapters enforce strict path-traversal containment.

---

## 4. `@multyverz/plugin-cli` (Live npm `1.0.1`, Staged `1.1.0`)

Unified developer CLI (`plugin-cli` and `multyverz-plugin` binaries):

```bash
# Scaffold an authoritative multiplayer project or standard stage plugin
npx @multyverz/plugin-cli create arena-duel --template mp-realtime-arena-v1

# Launch 4-seat 20 Hz QuickJS split preview with deterministic replay inspector
npx @multyverz/plugin-cli dev --seats 4 --port 5173

# Compile and enforce <= 32 KiB inline CSP client HTML, QuickJS rules AST checks, and manifest hashes
npx @multyverz/plugin-cli build
```

* **Credential security:** `plugin-cli config set api-key <key>` masks secret output and writes local config JSON with `0700` directory / `0600` file permissions. In CI environments, pass credentials via environment flags rather than persisting local config files.
