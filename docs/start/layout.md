---
title: Repository layout
description: Where the client, the API, the plugins, and the schema live in the Multyverz app.
section: start
order: 3
---

Paths below are in the app checkout.

| Path | Contents |
| --- | --- |
| `src/` | The client. `main.tsx` mounts `AppGate.tsx`, which shows sign-in and lazy-loads `App.tsx` after it |
| `server/` | The API: routing, auth, venues and games, parcels, wallet, music |
| `api/` | Vercel function entry points. `vercel.json` rewrites `/api/*` to `api/router.ts` |
| `vendor/plugins/`, `shared/plugin-releases.json` | Reviewed releases of the independent plugins. Vite mounts the browser files in dev and emits them in production |
| `public/plugins/` | Legacy Sync Stage and Trivia pages, plus the shared browser SDK |
| `tests/` | What `npm test` runs |
| `db/schema.sql` | Target Postgres schema for venues, the plugin registry, ledgers, parcels, and wallet records |
| `packages/` | w3Stream plugin-fabric packages. They are not part of this app's build |
| `docs/` | Design notes in the app repo. This manual is a different `docs/` folder |

## What stays out of the app build

Plugin source for CeeLo, AUX, and Backyard Beer Pong lives in sibling product repositories. The app ships version-pinned browser packages, two reviewed 3D clients, and a server-only CeeLo engine. Development, CI, and production builds work without checking those repositories out.

Forge proposals and contribution review live in the external Forge application. See [Launch plugins](/docs/plugins/overview).
