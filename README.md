# Multyverz docs

A static documentation site for Multyverz. Pages are Markdown, `.markdown`, or MDX files in `docs/`. Astro builds them into a manual with search, a sidebar, and a table of contents.

## Run

```bash
npm install
npm run dev
```

Open the URL the dev server prints. `npm run build` writes the static site to `dist/`. `npm run preview` serves that build.

A production build caches rendered Markdown in `node_modules/.astro`. Editing a page rebuilds that page. If you change `src/lib/markdown.ts`, delete `node_modules/.astro` before the next build.

## Add a page

Create `docs/<section>/<name>.md`. The folder name is the section. The first `#` heading is the title when you skip frontmatter. Set `title`, `description`, `order`, `badge`, or `draft` when you want control.

`draft: true` is visible in dev and omitted from the production build.

Known sections, in order: `start`, `world`, `plugins`, `operate`. Any other folder becomes its own section after those.

Use `.mdx` when a page needs a component from `src/components/mdx/`. Import it with the `@components` alias. Callouts in plain Markdown use a blockquote that starts with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, or `[!CAUTION]`.

The page [Add a page](docs/start/pages.md) is the same instructions inside the site.
