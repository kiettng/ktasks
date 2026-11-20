# Display customization preview QA — 2026-11-10

## Result

- TypeScript check passed.
- Production frontend compilation passed with Vite during preview verification.
- 18 unit tests passed, including malformed preference handling, width bounds and separate project keys.
- 27 browser scenario groups passed: general workspace (11), hierarchy (3), detail controls (4), inline editing (5), display customization (4).
- Browser suites reported zero JavaScript errors.

## Verified behavior

- Default task font is 16px; small/large selection changes it to 14/18px and survives reload.
- Pointer dragging, keyboard resizing, numeric width input, minimum bounds, double-click/Enter auto-fit and reset work.
- Column visibility applies to parent and subtask rows together. Name cannot be hidden.
- Switching projects isolates column preferences. Returning and reloading restores widths and visibility.
- Twelve color presets, keyboard selection, native color input, custom hex colors, rename preservation and persisted conditional rules work.
- Palette Escape does not close the field editor. Desktop and mobile palette bounds remain within the editor.
- Page layouts at 1440, 1024, 768 and 375px avoid page-level horizontal overflow; wide lists scroll within their own area. The mobile column menu stays within the viewport.
- Existing inline creation/editing, Board, subtask hierarchy, backup import/export and detail panel flows continue to pass.

## Preview artifacts

- `outputs/display-comfortable.png`
- `outputs/display-columns.png`
- `outputs/display-palette.png`
- `outputs/display-mobile.png`

All browser checks use isolated contexts with generated sample data. The installed application and user SQLite database were not opened or modified. The final 1.3.0 native packaged-runtime results are recorded in ../testing/TEST-RESULTS.md.

## Priority and category selector corrections

The approved follow-up replaces native priority and custom dropdown selects with a shared Radix Select. The option menu has a white surface, individually colored badges and a selected check mark. The default priority column is 160px so the full medium-priority label fits. The same component serves List, quick creation, detailed creation, and the task detail panel.

- Four additional selector scenario groups passed: mouse/keyboard/focus behavior; per-option colors, clearing and persistence; native-dialog portal and Escape behavior; phone and short landscape viewport bounds.
- All 27 existing browser scenario groups passed again after the shared-control change, for 31 browser scenario groups in total. All reported zero JavaScript errors.
- TypeScript, 18 unit tests and production frontend compilation passed again.
- Preview screenshots: `outputs/select-priority.png` and `outputs/select-category.png`.
- Existing native-control test adapters now exercise the custom option menu while retaining compatibility with the previous packaged release. The final native build follows the approved preview.
