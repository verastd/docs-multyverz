---
title: What Multyverz is
description: A MapLibre globe that zooms into a walkable three.js San Francisco, with parcels, avatars, voice, plugins, and a wallet.
section: start
order: 1
---

A MapLibre world globe that zooms into a walkable three.js San Francisco. Parcels, avatars, proximity voice, venue plugins, a music library, and a custodial multi-chain wallet live in one app.

> [!NOTE]
> This site reads Markdown and MDX from the `docs/` folder. Add a file and it becomes a page. The app itself is a separate repository and dev server.

## Stack

| Piece | What it is |
| --- | --- |
| Client | Vite, React 19, TypeScript, three.js, MapLibre GL, GSAP |
| Server | One request router. It runs as a Vercel function in production and as Vite middleware in development |
| State | Supabase for auth, Storage for the wallet vault and the parcel registry. Postgres for the music library. Cloudflare R2 for audio. LiveKit for voice |

Sign-in needs the two public Supabase variables. Everything else is optional on a local machine. Without a service-role key, the parcel registry and wallet vaults stay under `.data/`. Without LiveKit keys, voice stays off.

## What this manual is

The pages here are the reading copy of the app: how to run it, how a request is trusted, how plugins are pinned, and how the vault is sealed. The app repository README stays the operator checklist. When the two disagree, trust the code you are about to run.

## Where to go

- [Run it locally](/docs/start/run-it) if you want the world on `localhost:5173`.
- [Add a page](/docs/start/pages) if you want to extend this manual.
- [How requests are trusted](/docs/world/trust) before you change an API route.
