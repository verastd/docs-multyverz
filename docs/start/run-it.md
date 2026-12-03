---
title: Run it locally
description: Node 22, one install, and the two public Supabase variables. The rest of the environment is optional.
section: start
order: 2
---

The app wants Node 22. This manual is a separate Astro site. Start the app from the Multyverz app checkout, not from this folder.

> [!WARNING]
> Do not commit `.env.local`. This manual lists variable names, never values.

## Install

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then open `http://localhost:5173`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with the API mounted at `/api/*` |
| `npm run build` | Typecheck, then a production build into `dist/` |
| `npm run typecheck` | Typecheck the app, the server, and the tests |
| `npm test` | Server, store, and component tests (Vitest) |
| `npm run lint` | ESLint on the files listed in the script |
| `npm run preview` | Serve `dist/`. Static only. No API |

`npm run preview` will not exercise wallet, voice, or plugin routes. Use `npm run dev` for that.

## This manual

From this repository:

```bash
npm install
npm run dev
```

The docs server prints its own URL, usually `http://localhost:4321`. It does not boot the world.
