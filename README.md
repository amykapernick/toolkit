# Toolkit

Shared config, styles, components, workflows and templates for my projects.

| Where | What |
| --- | --- |
| `packages/tokens` | Palette, flavours, light/dark themes and the fonts they use |
| `packages/styles` | Base and component CSS |
| `packages/svelte`, `react`, `astro` | Components on top of the CSS |
| `packages/utils` | JavaScript helpers, CSS mixins, and Astro plugins |
| `packages/markdown` | Markdown on Satteri: callouts, code titles, tables, abbreviations, MDX, Notion |
| `packages/images` | Responsive images: sizes, file types, art direction, blurred placeholders, lazy loading |
| `packages/config` | ESLint, Stylelint, Prettier, PostCSS, html-validate, TypeScript, `lint-and-file-issues` |
| `packages/a11y` | Accessibility suite for a whole site, manual checklist, gradient contrast |
| `packages/cli` | `toolkit` command, templates and snippets |
| `.github/workflows`, `.github/actions` | Workflows and actions other repos call |
| `apps/library` | Local app for icons and fonts: roles for each flavour, brand and project, Google Fonts, installing fonts |
| `docs` | Reference site |

```sh
npm install
npm run dev               # reference site and flavour editor
npm run storybook         # React on 6006, with Svelte (6007) in its sidebar
npm test                  # unit tests, including contrast for every flavour and theme
npm run test:browser      # every story in every look, and the docs (build and build-storybook first). Heavy
npm run test:site         # the accessibility suite on the docs site. Heavy
npm run test:pa11y        # pa11y on each component (build-storybook first). Heavy
npm run a11y:dashboard    # open the dashboard of component issues
npm run catalogue         # what my GitHub repos have that could move here
npm run library           # icon and font library (apps/library), on this computer only
```

## Flavours

A **flavour** is one look. Every flavour has a light and dark **theme**.

| Flavour | For |
| --- | --- |
| `amyskapers` | The base: my site |
| `blog`, `talks` | Writing and slides |
| `family` | House and other family apps |
| `wedding` | Wedding sites |
| `aimhigher` | AimHigher Web, which also has its own component library |
| `joey` | Side projects and MVPs: my style, kept simple. One colour, plain headings |

Joey's one colour can be swapped with an accent: `data-flavour="joey" data-accent="orange"` (or `navy`,
`teal`, `green`, `pink`).

```css
@import '@amykapernick/tokens/fonts/family.css';
@import '@amykapernick/tokens/flavours/family.css';
@import '@amykapernick/styles/index.css';
```

Themes follow the device unless `data-theme="light"` or `"dark"` is set on `<html>`. Styles are in cascade layers, so a project's own CSS always wins.

### Changing or adding one

Use the flavour editor (`npm run dev`, then Flavour editor), which saves as you go, or edit `packages/tokens/src/flavours.json`.
A flavour lists only what differs from its parent (`extends`, or `amyskapers`):

| Field | What it is |
| --- | --- |
| `palette` | Colours that differ from `palette.json`: `base`, and `light`/`dark` for use in each theme |
| `roles` | Which colour does which job (`neutral` is the text colour), and surface colours per theme |
| `accents` | Colours the flavour can be switched to |
| `fonts`, `shape` | Font stacks; radii, borders, shadows, heading and button treatment |
| `overrides` | A token's value in one theme: a hex colour, `navy/light`, or `mix(navy/base, #ffffff, 40%)` |
| `contrast` | Contrast to aim for. 7 unless set; 4.5 is the lowest allowed |

A new flavour also goes in `flavourNames` in `packages/cli/src/commands.js` (a test checks).

## Accessibility

WCAG 2.2 AA is the minimum and AAA is the aim. Use the native HTML element first.

`@amykapernick/a11y` tests a whole site at four screen sizes: axe, pa11y, keyboard and focus, target size,
link text, headings, reflow, text spacing, motion, forms, consistency across pages, and contrast measured
from pixels.

```js
// config/a11y.config.mjs: what to test
export default { port: 4321, command: `npm run dev`, level: `AA` };
// config/playwright.config.mjs, run with -c
export default a11yConfig(options);
// tests/a11y.spec.mjs
await a11ySuite(options);
```

`level` is AA unless set, which still reports AAA. Each project chooses; `toolkit new` asks. `BASE_URL` tests a deployed site (with `SITE_PASSWORD`, if it asks for one), `PAGES=/,/about/` just
those pages. Run one group with `--project desktop -g contrast`.

### Components

`pa11y-components` runs pa11y (axe and HTML_CodeSniffer) on each Storybook story by itself, in each look, and pages too if they're listed:

```js
// config/pa11y.config.mjs
export default {
	level: `AA`,
	command: `npx vite preview storybook-static --outDir . --port 4396`,
	storybooks: [{ url: `http://localhost:4396/`, looks: [{ theme: `light` }, { theme: `dark` }] }],
	// Components on pages of their own, like Astro's, from a list of { component, name, path, root }
	examples: [{ name: `Astro`, url: `http://localhost:4395/`, list: `/examples.json` }],
};
```

`a11y-dashboard/` has a dashboard of the results: what's wrong with each component, when it was first seen, and
whether it's been fixed or come back. CI commits each pull request's results to it, so pull before you push again.
If two pull requests conflict there, keep `prod`'s version: CI adds the results again. The reference site's
Accessibility page shows this repo's, and `npx a11y-dashboard` opens any repo's. `--only button` tests part of it,
without changing the dashboard.

### By hand

Some things need a person: see `packages/a11y/CHECKLIST.md`. The `a11y-manual` workflow comments the ones a
pull request needs, as boxes to tick.

## Config

Config files go in `config/`, named `*.config.mjs`. Framework settings are separate, and combined with the main ones:

```js
// config/eslint.config.mjs. Also eslint.react and eslint.svelte
import base from '@amykapernick/config/eslint';
import astro from '@amykapernick/config/eslint.astro';

export default [...base, ...astro];
```

| File | Combine with |
| --- | --- |
| `eslint` | `[...base, ...astro]` |
| `stylelint` | `{ extends: [base, astro] }` |
| `prettier` | `{ ...base, ...astro }` |
| `postcss` | `postcss({ variables })` for Vite's `css.postcss`: `$variables`, mixins and nesting |
| `html-validate`, `tsconfig.base.json` | |

CSS Modules go beside their component; `@import '@amykapernick/utils/mixins.css'` for shared mixins.
`toolkit vscode` adds a VS Code task for each npm script, with the dev site starting when the folder opens.

## Markdown

```js
// Astro. MDX uses it too, with @astrojs/mdx
markdown: { processor: satteri(markdown(options)), syntaxHighlight: `prism` }
// Other Vite projects: .md imports give { html, headings, frontmatter }, .mdx a React component
plugins: [markdownFiles(options)] // from @amykapernick/markdown/vite
// Anywhere else. Anything unsafe is taken out unless it's `trusted`
const { html, headings, frontmatter } = await renderMarkdown(source, options);
```

| Writing | Gives |
| --- | --- |
| `> [!NOTE]`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION` | A notice. Text after it on the line is the title |
| ` ```js title="a.js" caption="What it does" ` | A labelled code block |
| `Table: …` straight after a table | Its caption. Tables scroll when they don't fit |
| `![alt](photo.jpg "Caption")` on its own | A figure |
| A YouTube or Vimeo link on its own | The video |
| A link to another site | Opens in a new tab, and says so |

| Option | What it does |
| --- | --- |
| `startLevel` | The first heading's level (2). Gaps between levels are closed |
| `abbreviations` | `{ WCAG: 'Web Content…' }`, explained where each is first used |
| `values` | Fills in `{{name}}` |
| `images` | `markdownImages()` from `@amykapernick/images`, for responsive images |

`@amykapernick/markdown/code.css` styles code blocks. From Notion:

```js
import { notionBlocks, notionToMarkdown } from '@amykapernick/markdown/notion';

// Notion's image links stop working after an hour, so save them
const markdown = await notionToMarkdown(await notionBlocks(notion, pageId), { image: saveImage });
```

## Images

No framework needed. Each image gets several widths, AVIF and WebP with a JPEG or PNG behind them, a blurred
placeholder without JavaScript, and its size so nothing moves as it loads. Nothing is made bigger than the original, location details are removed,
and results are kept so each is only made once.

```js
// Vite: Astro, SvelteKit, React
plugins: [images()] // from @amykapernick/images/vite
import photo from './photo.jpg?picture';
import Picture from '@amykapernick/images/astro'; // or /svelte, or { Picture } from /react
<Picture image={photo} alt="…" sizes="(width > 60rem) 50vw, 100vw" />

// Anything else
const make = createImages({ out: `public/images`, base: `/images` });
const html = pictureHtml(await make(`photos/a.jpg`), { alt: `…` });
```

| On a picture | |
| --- | --- |
| `priority` | Load it straight away, for the main image at the top of a page |
| `sources={[{ media: '(width < 40rem)', image: square }]}` | A different image on some screens |
| `fit`, `position` | Match the CSS `object-fit` and `object-position`, for the placeholder |

`toolkit-images photos public/images --manifest images.json` makes a whole folder.

## Modals

Modals are native `<dialog>`s, so the browser handles focus, Escape, the backdrop and the top layer.
Open one with state, or with no JavaScript:

```astro
<Button command="show-modal" commandfor="delete">Delete</Button>
<Modal id="delete" title="Delete gift">…</Modal>
```

## Hosting the site

The `deploy` workflow builds the site and sends it to Netlify, where `docs/netlify/edge-functions/password.js` asks
for a password. The `CI` workflow gives each pull request a preview, with Storybook in `/storybook/`, runs the
browser tests on it, and deletes it once the pull request is merged or closed. To set it up, make a Netlify project that isn't linked to the repo, then:

- In Netlify's environment variables, `SITE_PASSWORD`. Nothing is shown until it's set
- In GitHub's Actions variables, `NETLIFY_SITE_ID`. Nothing is deployed until it's set
- In GitHub's Actions secrets, `NETLIFY_AUTH_TOKEN`, and the same `SITE_PASSWORD`, so the tests can get in

## Installing

Packages are on this repo's [releases](https://github.com/amykapernick/toolkit/releases) instead of npm, so there's nothing to log in to.
All of them share a version.

```sh
npx --allow-remote=all https://github.com/amykapernick/toolkit/releases/latest/download/toolkit.tgz new astro-site my-site --flavour wedding
npx toolkit update            # move a project to the newest release
npx toolkit add notion-query-all.ts src/utils
```

In an existing project, list what's used in `package.json`, including what those packages need (`npm ls` says if one's missing):

```json
"@amykapernick/config": "https://github.com/amykapernick/toolkit/releases/download/v0.7.0/config.tgz"
```

npm 12 also needs `allow-remote=root` in `.npmrc`, which allows only the addresses in `package.json`.

Packages are for things that should stay the same everywhere. Snippets are copied in to be edited.

To release: `npm run release -- 0.7.0` on a branch. Merging it to `prod` releases it.

## Workflows

```yaml
jobs:
  checks:
    uses: amykapernick/toolkit/.github/workflows/node-checks.yml@prod
```

This repo has to be public for public repos to call its workflows.
