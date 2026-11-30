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
- Before finishing: `npm run lint:ci && npm run check && npm test && npm run build && npm run build-storybook && npm run test:browser`.
