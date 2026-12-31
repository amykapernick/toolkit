# Library app

The toolkit's own AGENTS.md applies too. This is a local app: it isn't released or deployed.

- **Keep it simple.** The least code that does the job, as few containers as possible, no abstractions for one use.
- **Semantic HTML first.** Use the native element (`button`, `a`, `dialog`, `details`, `fieldset`, `nav`, `ol`) before a `div`,
  and browser features before JavaScript. Only use ARIA when nothing in HTML does the job; prefer visible or `.sr-only` text.
- **Accessibility:** WCAG 2.2 AA has to pass; AAA is the aim. Don't lower or skip a check to make it pass.
- **Config** goes in `config/`, named `*.config.mjs`, with scripts pointing at it. Framework settings (`eslint.astro`) are combined
  with the main ones.
- **Markdown** goes through `@amykapernick/markdown`.
- **Styles:** CSS Modules beside each component, through PostCSS. Use tokens (`var(--text_primary)`), never hex values in
  components. Shared mixins are in `@amykapernick/utils/mixins.css`.
- **Style:** tabs, backtick strings, ESLint, Stylelint and Prettier from the toolkit's root `config/`.
- **VS Code:** every npm script has a task. After adding one, run `npx toolkit vscode`.
- **Toolkit packages** are the workspace's own (`"*"`), so changes to them show up straight away.
- Check `@amykapernick/*` (the toolkit) before writing a component, util, config or workflow.
- Notes for AI tools go in this file; `CLAUDE.md` only points here.

## This app

- The library is a folder of SVGs (`icons/`), fonts (`fonts/<id>/<weight>-<style>.<ext>`) and `library.json`, outside
  this repo. Only `src/lib/server/library.ts` reads and writes `library.json`. Re-read it before every change
  (`updateLibrary`): another computer may have synced a change into it. Never copy icons or fonts into the repo.
- Flavours' icon roles are saved in the toolkit's `flavours.json` (public: ids only) through `src/lib/server/flavours.ts`,
  which validates with `validateFlavours`. Brands and projects (`owner/<slug>`) are private, in `library.json`.
- Never read every icon's SVG in a request: there are tens of thousands on a NAS. Use the index in `library.ts`
  (`search`, `hasIcon`) and read only the SVGs a page shows (`iconSvgs`). Don't watch the icons folder.
- Anything machine-specific (the library path, synced folders) goes in `~/.config/library/config.json`, never in the library.
- Sync only removes files listed in a folder's `.icons.json` (collections) or `.library.json` (brands and projects). Keep it that way.
- Installing fonts must work on Linux and in WSL (Windows user fonts and the registry). Run commands with
  `execFileSync` and arguments, never a shell string.
- Fontsource: its API at `api.fontsource.org/v1/fonts`, files from its CDN. Keep the licence with the font.
- SVG Repo: one request a second, stop on 429, only follow page links the site gives. Keep the licence with the set.
- `src/lib/svg.ts` runs in the browser and on the server: string changes only, no Node APIs.
- Tests: `npm test` (node:test, no browser, never the real `flavours.json`: set `TOOLKIT_FLAVOURS`). Ask before running
  `test:a11y` (Playwright).
