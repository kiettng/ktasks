# Test coverage by version

Run `pnpm test` for the current model, persistence, formatting, column and notebook tests. `pnpm typecheck`, targeted ESLint and production builds are separate checks.

`notebooks.test.mjs` covers the 1.6 migration and current installed Tiptap schema, including tables, links, checklist, formatting and embedded images. Browser/native verification for 1.6 is recorded in `docs/testing/KTASK-1.6.0.md` and root `design-qa.md`.

The older browser/native scripts in this folder retain the 1.0–1.5 selectors and scenarios used for those releases. They are useful for targeted regression work but need their version-specific Docs/navigation selectors updated before being treated as a full 1.6 suite. Historical pass counts in older reports do not apply to a new release automatically. Always use an isolated browser origin and `MYNOTE_QA_DATA_DIR` for native tests.
