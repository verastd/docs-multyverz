---
title: Model textures
description: The city serves KTX2 copies of the models it loads. Source models stay untouched, and a stale copy is never shown.
section: world
order: 3
---

The 3D models in `public/models/` and `warehouse/` store textures as WebP, PNG, or JPEG. The GPU holds those uncompressed. A 2048² texture is about 22 MB. For the models the neighbourhood and the Meadowbrook interior load, the app serves GPU-compressed copies instead: KTX2, about an eighth of the memory on desktop, with textures resized only where the detail allows.

## Where the copies live

`npm run optimize:models` reads each model listed in `scripts/optimize-models/config.json` and writes a copy to `public/models-ktx/<same path>`. Warehouse models go to `public/models-ktx/warehouse/`. `public/models-ktx/manifest.json` records, per model, the SHA-256 of the source file the copy was made from.

The script only reads source models. It refuses to write outside `public/models-ktx/`. Replace or edit models in `public/models/` and `warehouse/` the way you already do.

## Stale copies are never shown

At dev-server start and at build, `vite.optimizedModels.ts` hashes every source model in the manifest. Loaders call `resolveModelUrl(url)` in `src/assets/modelUrl.ts`. That returns the compressed copy only when the source still matches. Otherwise it returns the original URL.

If you update a model and do not re-run the script, the app shows the new model uncompressed, and the build prints a line telling you to run `npm run optimize:models`.

## When to run it

After changing or adding a model listed in the config, run `npm run optimize:models` and commit the changed files under `public/models-ktx/`. Add new models to `models` in the config first.

| Flag | Effect |
| --- | --- |
| `-- --check` | Validate the copies without writing |
| `-- --dry-run <filter>` | Print the size plan |

The script converts only what is out of date, one model at a time. Each copy is checked against its source (same nodes, meshes, materials, animations, and byte-identical geometry) before it is written. A model that does not look right compressed goes under `exclude`, with the reason, or gets gentler settings under `overrides`.

## Loading

Load models through `getSharedGltfLoader()` in `src/assets/sharedGltfLoader.ts`. A plain `new GLTFLoader()` cannot read KTX2. Models used by several consumers in one renderer go through `acquireSharedGltf` in `src/assets/sharedGltfCache.ts`, so they are parsed and uploaded once.

To roll a model back, delete its entry from `public/models-ktx/manifest.json`, or delete the whole manifest. The app loads the original again.

QA notes live in `scripts/perf/` and in `docs/perf/PERFORMANCE_AUDIT_2026-11-30.md` in the app repo.
