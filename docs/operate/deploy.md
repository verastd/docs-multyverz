---
title: Deploy
description: Vercel serves the app. Hashed assets cache for a year. Shared multiplayer state belongs in Postgres.
section: operate
order: 1
---

`vercel.json` in the app repo holds the build settings, the `/api/*` rewrite, function time limits, cache rules, and security headers.

## Cache

Hashed build output under `/assets/` is cached for a year. Models, textures, and audio are too. When you replace a model file, bump the `?v=` on its URL.

## Content security policy

The app shell ships a `Content-Security-Policy-Report-Only` header. Violations are logged by `POST /api/csp-report`. Search the function logs for `[csp-report]`. Enforce the policy once that log is quiet.

Pages cannot be framed by other sites (`frame-ancestors 'self'`). Add origins to that header only if the app is embedded.

## More than one instance

Set `MVZ_SHARED_STATE=postgres` so venue, presence, and game state live in `DATABASE_URL`. Every instance then sees the same rooms. Without it, that state stays on the instance that handled the request.

## This manual

The docs site is a static Astro build. `npm run build` writes `dist/`. Any static host can serve that folder. It has no API and no secrets. Do not point it at the app's environment.
