---
title: How requests are trusted
description: Three credentials cover the API. A Supabase access token, an HttpOnly session cookie, and a plugin capability token.
section: world
order: 1
---

The server does not trust an id a client sends for a signed-in player. In venues and games, that id is derived from the account. The client id is only used for anonymous play.

## Three mechanisms

| Mechanism | Used for | Notes |
| --- | --- | --- |
| Supabase access token (`Authorization: Bearer`) | Wallet and parcel routes | Verified against Supabase on every request. Required for withdrawals |
| `mvz_session` cookie | Everything else | HttpOnly, 30 days. Minted by `POST /api/auth/session` from a verified Supabase token |
| Plugin capability token | Plugin pages calling `/api/plugins/*` | Minted by `POST /api/venues/heartbeat`. Scoped to the active venue, installation, plugin, and release |

## Production gate

Once Supabase and a session secret are configured, routes that mint tokens or change shared state require a signed-in session. Set `MVZ_ALLOW_ANON=1` to run a public demo without that gate. Development is never gated.

## Plugins and the sandbox

Legacy first-party pages depend on same-origin host APIs. Registry-owned inline pages are served by `GET /api/plugins/bundle` under an opaque-origin CSP sandbox. The stage resolves the active installation, supplies its scoped token, and checks the requesting frame.

Open the Marketplace to inspect the release and the permissions on a property.

## God Mode

God Mode is a client toggle. Outside production the server honours it as sent. In production it is honoured only for accounts listed in `MVZ_GOD_MODE_USERS`.
