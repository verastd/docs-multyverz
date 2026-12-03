---
title: Add a page
description: Drop a Markdown or MDX file in docs/ and the manual picks it up. Frontmatter is optional.
section: start
order: 4
---

A page is a file. The build reads `docs/**/*.{md,mdx,markdown}` and gives each file a URL.

> [!TIP]
> Put the file in a folder. `docs/world/night.md` lands in the section `world`. A file at the root of `docs/` lands in Notes.

## Minimum file

`docs/notes/field-note.md` in this repo has no frontmatter. The title is the first `#` heading. The description is the first paragraph. The section is the folder name.

```md
# Field note

Write the page. Rebuild, and it is in the sidebar.
```

The layout prints the title, so a leading `#` heading is removed from the body and does not show twice.

## Frontmatter

Add it when you want a specific order, a badge, or a description that is not the first paragraph.

```md
---
title: Night market
description: How the night lighting pass works.
section: world
order: 20
badge: Draft
draft: false
---

## Lights

Write the rest in Markdown.
```

| Field | Default |
| --- | --- |
| `title` | The first `#` heading, then a title made from the file name |
| `description` | The first paragraph |
| `section` | The first folder name. Root files use `notes` |
| `order` | `100`. Lower numbers sort first inside the section |
| `badge` | Hidden. A short label in the sidebar |
| `draft` | `false`. `true` shows the page in `npm run dev` and omits it from `npm run build` |

Known sections are Start, The world, Plugins, and Operate. Any other folder name becomes its own section, after those four.

## Callouts

In a `.md` file, a blockquote that starts with a GitHub alert becomes a callout. You do not need MDX.

```md
> [!NOTE]
> One fact the reader should not miss.

> [!WARNING]
> Something they can break.
```

The kinds are `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, and `CAUTION`.

## MDX

Use `.mdx` when the page needs a component. [Use a component](/docs/start/components) is one. Import from `src/components/mdx`, or from the `@components` alias.

Tables, fenced code, and headings work in every format. Code blocks use Shiki. Each page gets a sidebar entry, a table of contents from `h2` and `h3`, previous and next links, and a row in search.
