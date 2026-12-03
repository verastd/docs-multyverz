---
title: Ship a plugin release
description: Edit the product repo, test it there, then import reviewed bytes into the host. The host never builds proprietary source.
section: plugins
order: 2
---

The app builds from its own checkout. Use the sibling repositories only when you are editing a plugin. `vendor/plugins/` on the host is a distribution cache for reviewed builds. Edit product source in the product repository, then import a new version. Host CI does not clone proprietary source and does not run its build scripts.

## Where to edit

| Task | Working directory |
| --- | --- |
| AUX player, upload UI, album views, or visual identity | `multyverz-plugins/music-library/web/plugins/music-library/` |
| CeeLo browser table, art, or models | `multyverz-plugins/ceelo-street-dice/web/` |
| CeeLo shared-table HUD, dealer monitor, dice motion, or table geometry | `multyverz-plugins/ceelo-street-dice/native/src/plugins/` |
| Authoritative CeeLo rolls, turn order, or multiplayer rules | `multyverz-plugins/ceelo-street-dice/engine/src/` |
| Beer Pong gameplay, AI, table geometry, or HUD | `multyverz-plugins/backyard-beer-pong/native/src/plugins/` |
| Property admission, marketplace terms, host input, or release trust | The Multyverz app repository |

## Build, then import

From the product root, `npm ci --ignore-scripts` and `npm test` build the browser files and `release.json`. In either game's `native/` directory, run `npm ci --ignore-scripts` and `npm run build`. In CeeLo's `engine/`, run `npm ci --ignore-scripts` and `npm test`. Build private source only in a trusted checkout or an isolated worker.

Review the commit, the tests, the rights, the host compatibility, and the requested permissions. The manifest's SHA-256 inventory lets you verify the copied files. It is an unsigned candidate. Access to a candidate directory is not authority to promote it.

On the host, pass an explicit JSON file of reviewed capability strings, even when the set is empty. Copy the previous version's `capabilities` from `shared/plugin-releases.json` when the set did not change.

```bash
node scripts/plugin-release/browser-releases.mjs import ../multyverz-plugins/music-library /path/to/reviewed-grants.json
node scripts/plugin-release/browser-releases.mjs verify
```

The import writes a content-addressed gzip object and adds its digest, version, and capabilities to the lock. It rejects reuse of a version with different bytes or grants. Repeating an identical import is safe. Advance an alias in the lock only after the candidate is reviewed. Older version paths stay resolvable for properties that are still pinned to them.

If an interrupted import leaves `shared/plugin-releases.json.importing`, confirm nothing is still importing, remove that guard, and retry. An unreferenced archive does not make a version visible.

## Native and engine changes

Both games still use direct host scene integration. The native build and the registry install have to agree on the supported version.

```bash
node scripts/plugin-release/import-spatial.mjs ../multyverz-plugins/ceelo-street-dice/native
```

For a server engine change, build and test the private engine, then `npm pack` inside `engine/`. The tarball should contain only the compiled engine, declarations, package metadata, and the license. Copy the versioned tarball to the host's `vendor/plugins/`, install it with `npm install ./vendor/plugins/<new-file>.tgz`, and run the host table, session, persistence, and commerce tests plus the engine suite.

Deploy that change only through the server dependency. The static distribution must not contain the engine archive, server source, source maps, or credentials from that package.

> [!IMPORTANT]
> A green test run is not a Marketplace release. Promotion records the source commit, the lock, the digests, and a human approval, then copies those same bytes. It does not need write access to plugin source.
