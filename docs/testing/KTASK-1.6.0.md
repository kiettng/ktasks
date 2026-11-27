# KTask 1.6.0 — 27/11/2026

## Verified checks

- TypeScript: passed. Targeted ESLint for changed application/editor/model modules: passed.
- Current Node tests: 39 passed, 0 failed. Covers old backups, task/subtask/color/column compatibility, row-rule semantics, storage ordering, notebook migration and rich JSON round-trip/rejection. Frontend validation and 15 MiB capacity errors remain visible to the native close flush and preserve the last valid snapshot until a valid retry succeeds.
- The current installed Tiptap schema is exercised directly by a test. It verifies table `align` and link `title` defaults as well as font, color, highlight, checklist and embedded image attributes remain accepted by persistence validation.
- Rust SQLite release tests: 3 passed, 0 failed, covering reopen, stale revision rejection, invalid payload protection and bounded history.
- Desktop production frontend: passed; main JS approximately 426 kB, lazily loaded Docs approximately 496 kB before gzip. Web production build also passed. The web bundler warned that some Lucide exports could not use its optional import optimization and used ordinary imports.

## Browser and visual verification

Used a fresh local origin at port 1421 with representative 1.5-shaped test data. The user's installed database was not opened. Final verification used the production static frontend rather than relying only on development hot reload.

Observed old note migration to Chung, automatic notebook/default page for the second project, new section/page creation, rich heading/size/bold/color/highlight, alignment/indent/undo, checklist completion, table creation/add-row, safe link, local image converted to embedded WebP, page duplication/move, project isolation, Ctrl+K and reload persistence. Table, link, checked checklist, text formatting and embedded image all survived reload.

Also observed keyboard column reorder and resize, category grouping reflected immediately in Board, status-colored Board lanes with inline subtasks, and current overview metrics/recent-note links. Final production verification recorded no new browser error logs. Historical development hot-reload errors were resolved by a full reload and were not counted as a clean production run.

See [root design review](../../design-qa.md) for matched viewport comparisons and responsive results. At 390px the document root did not overflow horizontally; notebook navigation and ribbon remained reachable within their panes.

## Native application verification

Launched the 1.6.0 EXE using a fresh temporary `MYNOTE_QA_DATA_DIR` with an old-shaped SQLite fixture. The normal AppData profile and installed application were not changed.

- Existing 2 projects, 7 tasks, 3 subtasks, colors and old API note retained; notebooks initialized. The project without notes received Tổng quan.
- Through the Windows UI, created a page, renamed it Kiểm thử Windows 1.6, entered multiple lines and bold formatting.
- Entered an extra line with the editor still focused and immediately clicked the Windows close button. The application closed after persistence.
- Read the private QA SQLite after closure: all text, including the final line, and rich bold marks were present at revision 8. The old API note and second project's default note remained.
- Relaunched the EXE; the Docs page list visibly restored the new note and its saved text preview.
- Windows PE resources report ProductName KTask and ProductVersion 1.6.0.

These are targeted 1.6 checks. Historical 1.5 browser/native scenario counts are not presented as rerun 1.6 results. The installer is checked as an archive and its bundled application is compared to the tested executable; installation over the user's actual app is intentionally left to the user's normal update.

## Final installer

The final Windows x64 NSIS build passed and includes the official offline WebView2 runtime. KTask-Setup.exe is 301,242,101 bytes; KTask.exe is 10,717,696 bytes. Both PE resources report KTask 1.6.0. A complete 7-Zip archive integrity test passed, and the bundled mynote.exe was extracted successfully. Both the bundled and native-tested final executables differ from the standalone EXE only at offsets 8801456–8801458, Tauri's three-byte UNK/NSS marker; all other bytes match. The final native build reopened the prior QA notes and committed subsequent valid rich edits. Release checksums are distributed with SHA256SUMS.txt.

## Practical limits

Offline personal workspace, no multi-device synchronization. Pages support structured rich text rather than OneNote's freeform canvas/handwriting. Text is bounded to 100,000 characters, rich JSON to 4 MiB serialized character units and total saved workspace to 15 MiB UTF-8. Embedded image input is limited to PNG/JPEG/WebP, 8 MiB and 40 megapixels, then resized to a maximum 1400px long edge. Browser localStorage may have a smaller quota than native SQLite. Native history retains at most 20 prior workspace snapshots.
