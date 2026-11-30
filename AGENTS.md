# Toolkit

- Public repo: no secrets, private hostnames or personal data. `catalogue.local.md` stays untracked.
- Colours only come from `packages/tokens`. Component CSS uses semantic tokens, never hex values.
- A component's CSS lives once in `packages/styles`; Svelte and React versions must behave the same.
- Plain CSS with native nesting, tabs, backtick strings in JS.
- WCAG 2.2 AA is the minimum, AAA wherever possible. Don't lower a test to make it pass.
- Modals are native `<dialog>`. Use browser features (`closedby`, `command`/`commandfor`) before JavaScript.
- A new or changed component needs its Svelte and React versions and a story in each. Static ones get an Astro version too.
- Nothing copied from work or client repos (`~/makerx`, `~/web`). Ideas are fine, code isn't.
- Say in a comment which project shared code came from.
- Run a second dev server with `astro dev --ignore-lock --port <n>`. `astro dev stop` stops whichever is running, including the user's.
- **Ask before running Playwright** (`test:browser`, `test:site`): it overpowers the user's computer. Say how many tests first, and use one worker.
- Semantic HTML first: the native element, then ARIA only for what's missing.
- Every npm script has a VS Code task: `node packages/cli/src/index.js vscode` adds new ones. The dev site starts on open.
- Config preferences: ESLint 10, Stylelint 17 (18 isn't supported by stylelint-use-nesting yet), Prettier, PostCSS with CSS Modules. Framework settings extend the base.
- Notes for AI tools go in AGENTS.md; CLAUDE.md only points to it.
- The wedding projects are in progress: their differences from each other don't matter.
- Before finishing: `npm run lint:ci && npm run check && npm test && npm run build && npm run build-storybook`.
