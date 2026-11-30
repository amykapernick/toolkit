# {{name}}

- **Keep it simple.** The least code that does the job, as few containers as possible, no abstractions for one use.
- **Semantic HTML first.** Use the native element (`button`, `a`, `dialog`, `details`, `fieldset`, `nav`, `ol`) before a `div`,
  and browser features before JavaScript. Only use ARIA when nothing in HTML does the job; prefer visible or `.sr-only` text.
- **Accessibility:** WCAG 2.2 {{level}} has to pass; AAA is the aim. Don't lower or skip a check to make it pass.
- **Config** goes in `config/`, named `*.config.mjs`, with scripts pointing at it. Framework settings (`eslint.astro`) are combined
  with the main ones.
- **Markdown** goes through `@amykapernick/markdown`.
- **Styles:** CSS Modules beside each component, through PostCSS. Use tokens (`var(--text_primary)`), never hex values in
  components. Shared mixins are in `@amykapernick/utils/mixins.css`.
- **Style:** tabs, backtick strings, ESLint, Stylelint and Prettier from `@amykapernick/config` (see `config/`).
- **VS Code:** every npm script has a task. After adding one, run `npx toolkit vscode`.
- **Toolkit packages** come from a GitHub release. `npx toolkit update` moves them all to the newest.
- Check `@amykapernick/*` (the toolkit) before writing a component, util, config or workflow.
- Notes for AI tools go in this file; `CLAUDE.md` only points here.
