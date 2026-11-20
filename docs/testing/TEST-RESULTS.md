# KTASKS 1.5.0 — 14/11/2026

## Result

- TypeScript passed.
- Unit/model/storage/formatting tests: 29 passed, 0 failed. Includes legacy backups, Docs/row-rule round-trips and invalid data rejection, rule priority/checkbox/date/number/empty semantics, wrap preferences and contrast across 4,096 sampled badge colors.
- Browser scenarios: 40 groups passed (general 11, hierarchy 3, detail controls 4, inline editing 5, display customization 4, task selectors 4, flexible workspace 5, KTASKS features 4). Zero page JavaScript errors.
- Visual QA: passed against the user's 1741 × 830 reference; see ../qa/design-qa.md and outputs/ktasks-preview.png.
- Production static frontend and Windows x64/NSIS build passed.
- Rust SQLite tests: 3 passed, 0 failed.
- Final standalone EXE and installer-extracted EXE: each passed all 16 native groups, zero page JavaScript errors.

## End-to-end story

The UI edits notes/tasks and formatting → the serialized workspace repository validates and queues snapshots → Tauri IPC commits SQLite → closing flushes pending writes → reopening restores the saved notes, fields, colors and display preferences. The browser version follows the same validation with isolated localStorage. No cloud credentials or external API are required.

Both native runs first open archived MYTASK 1.4.0 in a fresh temporary SQLite/WebView2 profile, write a distinct legacy title, close it and then open KTASKS 1.5.0 on that exact profile. The title survives. The user's installed app and database were not opened or modified.

Native checks cover menus and dropdown presets; direct task edits; subtasks; font/width/visibility; real column drag/drop; PMIS checkbox centering and row tint persisted in SQLite; per-column multiline wrap; grouping/sort controls and Board moves; configured priority/status colors; close/reopen; and Docs content typed immediately before closing while its textarea remains focused. Docs restore after restarting.

Browser checks additionally verify first-match rule precedence, reorder/disable, Docs search/project isolation/delete/undo, preserving notes during project edits, cleaning rules when fields are deleted, backup validation and mobile viewport bounds. Badge soft variants retain at least 4.5:1 foreground contrast.

## Installer and compatibility

Setup: 220,839,522 bytes. Standalone EXE: 10,594,816 bytes. The final installer passed a complete 7-Zip integrity test; PE resources report KTASKS 1.5.0. Standalone/bundled EXEs differ only in Tauri's three-byte UNK/NSS bundle marker and were both tested directly.

Generated NSIS uses the KTASKS display name while retaining MYNOTE's uninstall/install-directory keys. Application identifier, SQLite filename, WebView2 storage keys and workspace version 1 remain stable. Notes and row rules are optional project data and included in JSON backups. Column wrap is a machine-local display preference.

The installer UI and upgrading over the user's live installation were not automated. First-time WebView2 setup on a clean machine and native backup file-picker dialogs were not automated. The setup includes offline WebView2 and remains unsigned.

## Evidence and delivery

- outputs/native-release-results.json and native-bundled-results.json
- outputs/installer-release-results.json, installer-identity-results.json and release-resource-results.json
- outputs/native-desktop.png and native-hierarchy.png
- ../qa/design-qa.md; ../design-system/ktasks-1.5.md; outputs/ktasks-*.png
- outputs/release/SHA256SUMS.txt

Release evidence above records the original 14/11/2026 packaging. On 20/11/2026, local archives moved to ../archive/releases/v1.4.0 (relative to the repository root). Current distribution files are in ../releases/1.5.0 and GitHub Releases. Native build output remains outputs/release. These local evidence files and historical binaries are excluded from Git. See [repository preparation checks](REPOSITORY-CHECKS.md).
