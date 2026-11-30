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
npm run dev               # reference site and flavour editor
npm run storybook         # React on 6006, with Svelte (6007) in its sidebar
npm test                  # unit tests, including contrast for every flavour and theme
npm run build && npm run build-storybook && npm run test:browser
npm run catalogue         # what my GitHub repos have that could move here
```

## Flavours

A **flavour** is one look. Every flavour has a light and dark **theme**.

| Flavour | For |
|---|---|
| `amyskapers` | The base: my site |
| `blog`, `talks` | Writing and slides |
| `family` | House and other family apps |
| `wedding` | Wedding sites |
| `joey` | Side projects and MVPs: my style, kept simple. One colour, plain headings |

Joey's one colour can be swapped with an accent: `data-flavour="joey" data-accent="orange"` (or `navy`,
`teal`, `green`, `pink`).

```css
@import '@amykapernick/tokens/flavours/family.css';
@import '@amykapernick/styles/index.css';
```

Themes follow the device unless `data-theme="light"` or `"dark"` is set on `<html>`. Load the flavour's
fonts in the project. Styles are in cascade layers, so a project's own CSS always wins.

### Changing or adding one

Use the flavour editor (`npm run dev`, then Flavour editor) or edit `packages/tokens/src/flavours.json`.
A flavour lists only what differs from its parent (`extends`, or `amyskapers`):

| Field | What it is |
|---|---|
| `palette` | Colours that differ from `palette.json`: `base`, and `light`/`dark` for use in each theme |
| `roles` | Which colour does which job (`neutral` is the text colour), and surface colours per theme |
| `accents` | Colours the flavour can be switched to |
| `fonts`, `shape` | Font stacks; radii, borders, shadows, heading and button treatment |
| `contrast` | Contrast to aim for. 7 unless set; 4.5 is the lowest allowed |

A new flavour also goes in `flavourNames` in `packages/cli/src/commands.js` (a test checks).

## Accessibility

WCAG 2.2 AA is the minimum and AAA is the aim. Text colours are adjusted until they reach 7:1. The
browser tests run axe's A, AA and AAA rules on every story in every flavour, accent and theme, and check
that controls are at least 44px tall. Automated checks don't cover everything: content, reading level and
screen reader behaviour still need a person.

## Modals

Modals are native `<dialog>`s, so the browser handles focus, Escape, the backdrop and the top layer.
Open one with state, or with no JavaScript:

```astro
<Button command="show-modal" commandfor="delete">Delete</Button>
<Modal id="delete" title="Delete gift">…</Modal>
```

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
