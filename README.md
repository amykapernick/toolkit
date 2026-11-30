# Toolkit

Shared config, styles, components, workflows and templates for my projects.

| Where | What |
|---|---|
| `packages/tokens` | Palette, flavours and light/dark themes |
| `packages/styles` | Base and component CSS |
| `packages/svelte`, `react`, `astro` | Components on top of the CSS |
| `packages/utils` | JavaScript helpers, CSS mixins, and Vite, Astro and rehype plugins |
| `packages/config` | ESLint, Stylelint, Prettier, PostCSS, html-validate, TypeScript, `lint-and-file-issues` |
| `packages/a11y` | Accessibility suite for a whole site, manual checklist, gradient contrast |
| `packages/cli` | `toolkit` command, templates and snippets |
| `.github/workflows`, `.github/actions` | Workflows and actions other repos call |
| `docs` | Reference site |

```sh
npm install
npm run dev               # reference site and flavour editor
npm run storybook         # React on 6006, with Svelte (6007) in its sidebar
npm test                  # unit tests, including contrast for every flavour and theme
npm run test:browser      # every story in every look, and the docs (build and build-storybook first). Heavy
npm run test:site         # the accessibility suite on the docs site. Heavy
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
| `aimhigher` | AimHigher Web, which also has its own component library |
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

WCAG 2.2 AA is the minimum and AAA is the aim. Use the native HTML element first.

`@amykapernick/a11y` tests a whole site at four screen sizes: axe, pa11y, keyboard and focus, target size,
link text, headings, reflow, text spacing, motion, forms, consistency across pages, and contrast measured
from pixels. It came from aimhigher.

```js
// config/a11y.options.mjs: what to test
export default { port: 4321, command: `npm run dev`, level: `AAA` };
// config/a11y.config.mjs
export default a11yConfig(options);
// tests/a11y.spec.mjs
await a11ySuite(options);
```

`level: 'AA'` fails on AA and only reports AAA. `BASE_URL` tests a deployed site, `PAGES=/,/about/` just
those pages. Run one group with `--project desktop -g contrast`.

Some things need a person: see `packages/a11y/CHECKLIST.md`. The `a11y-manual` workflow comments the ones a
pull request needs, as boxes to tick.

## Config

```js
// config/eslint.config.mjs (or /react, /svelte, or no suffix)
export { default } from '@amykapernick/config/eslint/astro';
// config/stylelint.config.mjs
export default { extends: [`@amykapernick/config/stylelint`] };
// config/prettier.config.mjs (or /svelte, or no suffix)
export { default } from '@amykapernick/config/prettier/astro';
// Vite's css.postcss: $variables, mixins, rgba($hex, 0.5) and nesting
postcss({ variables })
```

CSS Modules go beside their component; `@import '@amykapernick/utils/mixins.css'` for shared mixins.
`toolkit vscode` adds a VS Code task for each npm script, with the dev site starting when the folder opens.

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
