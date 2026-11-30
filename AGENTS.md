# Toolkit

- Public repo: no secrets, private hostnames or personal data. `catalogue.local.md` stays untracked.
- Colours only come from `packages/tokens`. Component CSS uses semantic tokens, never hex values.
- A component's CSS lives once in `packages/styles`; Svelte and React versions must behave the same.
- Plain CSS with native nesting, tabs, backtick strings in JS.
- Before finishing: `npm run lint:ci && npm run check && npm test && npm run build && npm run test:a11y`.
