---
title: Environment
description: The variable names that matter in production. Values stay in .env.local and in the host, never in this manual.
section: world
order: 2
---

`.env.example` in the app repo lists every variable with comments. Names are below. Values are not.

> [!IMPORTANT]
> Production needs the Supabase URL and anon key for sign-in. Wallet and parcel routes also need the service-role key. Back up `MULTYVERZ_VAULT_MASTER_KEY` offline.

| Variable | Needed | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Sign-in |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Wallet vault and parcel registry in Storage |
| `MULTYVERZ_VAULT_MASTER_KEY` | set it | Seals every user's wallet keys. Without it, the service-role key is used |
| `MULTYVERZ_SESSION_SECRET` | set it | Signs the session cookie. Without it, a key derived from the service-role key is used |
| `MULTYVERZ_FABRIC_SECRET` | set it | Signs plugin capability tokens. Falls back to `LIVEKIT_API_SECRET`. With neither, capability tokens are off |
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | for voice | Proximity voice and video |
| `DATABASE_URL`, `R2_*` | for music | Music library and DMCA tooling |
| `MVZ_ADMIN_TOKEN`, `DMCA_AGENT_*` | for music | DMCA admin page and agent details |
| `ETH_RPC_URL`, `BASE_RPC_URL`, `BSC_RPC_URL`, `SOLANA_RPC_URL` | recommended | Paid RPC endpoints. The public defaults rate-limit |
| `XRPL_OMNIBUS_ADDRESS`, `WAX_OMNIBUS_ACCOUNT`, `WAX_OMNIBUS_START_BLOCK` | for XRP / WAX deposits | Omnibus deposit accounts. WAX deposits are not detected without the start block |
| `MVZ_GOD_MODE_USERS` | optional | Accounts allowed to use God Mode on parcels in production |
| `MVZ_SHARED_STATE` | for multiplayer | `postgres` keeps venue, presence, and game state in `DATABASE_URL` so every instance shares it |
| `MVZ_ALLOW_ANON` | demo only | `1` runs a public demo without the production session gate |

Copy `.env.example` to `.env.local` for local work. Set the same names in the host for production. Do not paste secrets into a page in `docs/`.
