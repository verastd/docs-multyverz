# Field note

This page has no frontmatter. The title is the heading, the section is the folder name, and this paragraph is the description.

That is the whole trick. `docs/notes/field-note.md` was enough. The sidebar calls the section Notes because the folder is `notes`, and Notes was not one of the four sections the manual ships with.

## When you want control

Add frontmatter for a title that is not the heading, a description that is not the first paragraph, an `order`, or `draft: true`. [Add a page](/docs/start/pages) lists each field.

## When you want a component

Rename the file to `.mdx` and import one. [Use a component](/docs/start/components) is the pattern. Stay in Markdown until the layout needs it.
