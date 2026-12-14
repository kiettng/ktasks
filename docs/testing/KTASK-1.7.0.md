# KTask 1.7.0 — 14/12/2026

## Automated verification

- Node tests: 49 passed, 0 failed. The ten additional tests cover pane preferences/bounds and shrinking layouts, real ProseMirror rectangular selections, merge/split/undo/redo without text loss, selected-cell formatting, merged column widths and auto sizing, row sizing, backup validation and unsafe styles, plus loading the latest queued snapshot after a view remount.
- TypeScript and targeted ESLint for changed application/editor/layout/storage modules: passed.
- Rust release SQLite tests: 3 passed, 0 failed (reopen, stale writes, invalid payload protection and bounded history).
- Desktop production frontend and web production build: passed. Main JS approximately 433 kB, lazy Docs approximately 511 kB before gzip. Vite reports the Docs chunk above its 500 kB advisory threshold; the web build retains the existing optional Lucide import-optimization warnings and completes successfully.

## Browser verification

Used the default synthetic workspace at isolated origin `127.0.0.1:1423`. Production checks used the built static frontend. No personal application database was opened.

- Inserted 3 × 3 table, entered six cell values, selected a 2 × 2 region via the non-drag dialog and merged it. All text remained. Split and undo restored the expected structure; adding a row changed the toolbar to 4 × 3 and undo restored 3 × 3.
- Applied purple fill, blue 2px border, middle vertical alignment, 210px columns and 96px rows. The merged cell, content, styles and dimensions survived full reload.
- Dragged sidebar 280 → 250px, notebook tree 180 → 200px and page list 190 → 210px. Inspector drag 370 → 410px, keyboard adjustment and numeric entry to 420px worked; reload restored 420px. Sidebar and page widths also survived reload.
- Corrected a layout issue found at 1280 × 720: the original inline property controls consumed editor height. Properties now use a separate dialog; the editor scrolls inside its pane and the footer/header stay visible.
- At 390 × 844, document root width and scroll width both remained 390px. Resize handles are hidden and the formatting dialog, including Xong, remains reachable. Temporary viewport override was reset.
- No browser error logs in the final production check.

Screenshots: [Docs table](../qa/ktask-1.7/docs-table.png), [table properties](../qa/ktask-1.7/table-format.png), [narrow table properties](../qa/ktask-1.7/table-format-mobile.png).

## Windows application

Native testing uses a new temporary `MYNOTE_QA_DATA_DIR` with three sample projects, twelve tasks, one subtask and a 1.6-compatible rich table. The 1.6 EXE opened it, then the 1.7 EXE opened the same profile. Accessibility inspection showed the projects, twelve tasks, old subtask and new pane handles. Normal AppData and the installed application remain untouched.

Windows remained at its lock screen during this run. Direct native pointer/keyboard actions and close/reopen after a new table edit could not be completed; they are not reported as passed. The table and pane interaction checks above were performed on the production browser frontend, and persistence/SQLite behavior is additionally covered by the automated tests. No installation over the user's existing application was performed.

## Installer verification

The final x64 NSIS build passed and includes offline WebView2. KTask-Setup.exe is 302,367,762 bytes; KTask.exe is 10,723,840 bytes. Both report ProductName KTask and ProductVersion 1.7.0. Full 7-Zip archive integrity test and extraction of the bundled executable passed. The bundled and startup-tested executables differ from the standalone only at offsets 8807552–8807554, Tauri's three-byte UNK/NSS bundle marker; all other bytes match. Release files are distributed with SHA256SUMS.txt.

## Compatibility and limits

App identifier, SQLite filename and workspace version remain unchanged. Old notes/backups are accepted. Advanced table attributes are supported in 1.7; use 1.7 or later to reopen a backup containing those attributes. Pane widths are local preferences, excluded from JSON backups.

Split preserves merged text in the first resulting cell; undo restores the exact earlier arrangement. Column widths apply consistently across logical columns, including merged cells; row height is content-aware. Insert/add controls support up to 30 rows/columns. Existing page, image and total-workspace limits remain unchanged. This is structured rich text, without freeform drawing, handwriting or cloud sync.
