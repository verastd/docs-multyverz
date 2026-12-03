# Multyverz public documentation

This Astro site publishes sanitized documentation for the Multyverz world. Internal PRDs, security specifications, credentials, private operational material and owner-only content must not be stored in this public repository.

## Development

```bash
npm ci
npm run dev
npm run build
```

Node 22.12 or later is required by the current package manifest. The public build is static and writes `dist/`.

Pages are Markdown under `docs/<section>/<name>.md`; the content collection also supports MDX. Public pages must be reviewed for disclosure before publication. Draft status is not an access control mechanism.

Start with [What Multyverz is](docs/start/welcome.md), [Getting started](docs/start/run-it.md), [Roadmap](docs/start/roadmap.md) and [Changelog](docs/start/changelog.md).

Owner-only documentation requires a separately protected content store and server-side authorization. It must never enter the public static build, search index or Git history.
