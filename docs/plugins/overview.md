---
title: Launch plugins
description: CeeLo, AUX, and Backyard Beer Pong each keep their own source. Multyverz keeps the exact releases it offers.
section: plugins
order: 1
---

Each product has its own source history, maintainers, license, and release cycle. Multyverz keeps custody of the exact bytes it offers to players. Forge is where people propose and build software. The Marketplace is where people decide what they trust and what to install on a property.

A purchase has to keep working if the developer renames a GitHub account, makes a repository private, or leaves the platform.

## Three launch products

| Product | Id | What the product repo owns | What Multyverz supplies |
| --- | --- | --- | --- |
| CeeLo | `ceelo-street-dice` | The browser table, fonts and models, native HUD and dice rig, and the authoritative server rules in `engine/` | Placement, player identity, venue state, persistence, admission, and license enforcement |
| AUX | `music-library` | The player, catalog and upload controls, visual identity, packaged SDK, and browser release | The music service, spatial speaker bridge, account authentication, media storage, takedowns, and privileged media-engine access |
| Backyard Beer Pong | `backyard-beer-pong` | Launcher, artwork, 3D table, input, AI, rules, and HUD | The reviewed native adapter, backyard placement, and host-mediated presence |

CeeLo is a private, proprietary, one-time per-property offer. Price and currency are still a commercial decision. AUX is free to install. Project code is MIT, and bundled fonts keep their OFL notices. Beer Pong is a free proprietary distribution: a partner can grant distribution rights and still keep source and art.

All three keep their product ids. The reference backyard runs CeeLo `1.1.0`. AUX and Beer Pong stay on `1.0.0`. Price, source visibility, license, runtime privilege, listing visibility, and permission to install are separate. Changing a price affects future offers. Changing a GitHub visibility flag never changes a buyer's grant.

## What the app checkout holds

The app ships version-pinned browser packages, two reviewed 3D clients, and a server-only CeeLo engine. It does not hold an authoring copy of those three browser plugins. Sibling checkouts under `multyverz-plugins/` are where the product source is edited.

Legacy Sync Stage and Trivia stay built in. Third parties cannot opt into the in-process native path. The two reviewed native clients and the CeeLo server engine change only by deploying the host.

[Ship a plugin release](/docs/plugins/releases) is the import and rollback path.
