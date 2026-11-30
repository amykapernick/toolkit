# {{name}}

- **Semantic HTML first.** Use the native element (`button`, `a`, `dialog`, `details`, `fieldset`, `nav`, `ol`) before a `div`
  with a role, and browser features before JavaScript. ARIA only fills gaps.
- **Accessibility:** WCAG 2.2 AA is the minimum and AAA is the aim. Don't lower or skip a check to make it pass.
- **Styles:** CSS Modules beside each component, through PostCSS. Use tokens (`var(--text_primary)`), never hex values in
  components. Shared mixins are in `@amykapernick/utils/mixins.css`.
- **Style:** tabs, backtick strings, ESLint, Stylelint and Prettier from `@amykapernick/config` (see `config/`).
- **VS Code:** every npm script has a task. After adding one, run `npx @amykapernick/toolkit vscode`.
- Check `@amykapernick/*` (the toolkit) before writing a component, util, config or workflow.
- Notes for AI tools go in this file; `CLAUDE.md` only points here.
