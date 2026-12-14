# KTask 1.7.0 — visual and interaction QA

Reviewed at 1280 × 720 using the production static frontend and synthetic data on a separate local origin. The approved 1.6 navy/white composition, logo, colors and typography remain in place.

Verified all four pane boundaries by pointer drag; the inspector also by keyboard and numeric entry. Reload restored the saved widths. Notebook tree and page list remain fitted to available space without a jump at the end of dragging.

Verified table insertion, rectangular region selection, merge, split, undo, add-row, cell fill, border and dimensions. Content and merged-cell styles survived reload. The contextual toolbar and a separate properties dialog leave the editor usable at ordinary laptop height. The editor owns its scroll and the footer/header remain visible.

At 390 × 844 the document root had no horizontal overflow. Resize handles are hidden for the compact layout. The table-properties dialog and Xong button remained visible; the viewport override was reset. Final production check recorded no browser errors.

Evidence: [Docs table](docs/qa/ktask-1.7/docs-table.png), [table properties](docs/qa/ktask-1.7/table-format.png), [compact properties](docs/qa/ktask-1.7/table-format-mobile.png).

The Windows EXE starts with a separate QA SQLite/WebView profile and reads previous data. A locked Windows session currently prevents direct native input; this is a test coverage limitation, not a claimed native interaction pass. See [full 1.7 verification](docs/testing/KTASK-1.7.0.md).

Previous visual evidence is retained under docs/qa/ktask-1.6 and [1.6 verification](docs/testing/KTASK-1.6.0.md).
