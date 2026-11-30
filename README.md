# Toolkit

Shared config, styles, components, workflows and templates for my projects.

| Where | What |
|---|---|
| `packages/tokens` | Palette, flavours and light/dark themes |
| `packages/styles` | Base and component CSS |
| `packages/svelte`, `react`, `astro` | Components on top of the CSS |
| `packages/utils` | Framework-free helpers |
| `packages/config` | ESLint, Stylelint, Prettier, TypeScript, `lint-and-file-issues` |
| `packages/cli` | `toolkit` command, templates and snippets |
| `.github/workflows`, `.github/actions` | Workflows and actions other repos call |
| `docs` | Reference site |

```sh
npm install
npm run dev         # reference site
npm test            # unit tests, including contrast for every flavour and theme
npm run build && npm run test:a11y
npm run catalogue   # list what my GitHub repos have that could move here
```

## Flavours

A **flavour** is one project's look (`kapers`, `blog`, `house`, `wedding`…). Every flavour has a light
and dark **theme**. `kapers` is the base; the rest list only what's different, in
`packages/tokens/src/flavours.js`. Text colours are adjusted until they're readable, and tests fail if
any pair isn't.

```css
@import '@amykapernick/tokens/flavours/house.css';
@import '@amykapernick/styles';
```

Themes follow the device unless `data-theme="light"` or `"dark"` is set on `<html>`. Load the flavour's
fonts in the project. Styles are in cascade layers, so a project's own CSS always wins.

To add a flavour: add it to `flavours.js` and to `flavourNames` in `packages/cli/src/commands.js`.

## Starting a project

```sh
npx @amykapernick/toolkit new astro-site my-site --flavour wedding
npx @amykapernick/toolkit add notion-query-all.ts src/utils
```

Packages are for things that should stay the same everywhere. Snippets are copied in to be edited.

## Workflows

```yaml
jobs:
  checks:
    uses: amykapernick/toolkit/.github/workflows/node-checks.yml@prod
```

This repo has to be public for public repos to call its workflows.
