# KTASKS 1.5.0

Approved 2026-11-14: rename; compact light workspace from the supplied screenshot; project Docs; text wrap; prioritized conditional row backgrounds; centered checkbox cells. The user authorized implementation, testing and packaging in the same task.

## Visual system

Keep the supplied purple task icon, Segoe UI and established Lucide icon family. Use a narrow dark rail, pale sidebar, compact header, light borders, pastel controls, one toolbar and a 380px detail pane. Preserve 14/16/18px task font options, with a 16px default. The reference capture uses 14px. Badge foregrounds meet 4.5:1 contrast against the pastel background.

## Docs and formatting

- Project docs have title/content and created/updated timestamps. The plain-text editor autosaves through the existing serialized persistence queue. Search, delete/undo, project filtering and native-close flushing are supported. Content is never rendered as HTML.
- Ordered project rowRules use the first enabled matching rule. Support checkbox ticks, text contains, numeric/date comparisons and empty/nonempty values. Apply a readable tint to task and associated subtask rows, preserving it during hover/selection.
- The Columns menu toggles wrap separately for names and text fields; wrapped text supports multiline editing. These display preferences remain local to the machine.
- Center custom checkbox cells horizontally/vertically; retain completion and subtask controls in the name column.

## Compatibility

Keep workspace version, app identifier, SQLite filename, WebView2/localStorage keys and installer registry identities unchanged. Old data may omit docs/rowRules. Include new data in JSON backups and validate before replacement. Preserve notes/rules during project edits; remove dependent rules when fields disappear and update them when dropdown options are renamed. MYTASK 1.4.0 is archived before modifications. Delivered artifacts use KTASKS filenames.
