# Controls preview — 10/11/2026

Scope: user-approved compact controls based on the two supplied screenshots, plus opening, expanding, collapsing and closing task details. Preview only; the Windows installer has not been rebuilt.

## Visual decisions

- White workspace, neutral tabs, blue primary action and rounded filter chips.
- Compact status-tinted task rows with labeled status pills and a blue selected-row outline.
- Task details start below the project strip, with a sticky toolbar, document title and quiet property controls.
- Panel width at 1440px: 560px normally; approximately 979px when expanded. Closing restores the task list's full width.
- Existing Lucide icon family retained. New icon controls have accessible names, native title tooltips, visible focus states and expanded state.

## Verification

- `tsc --noEmit`: passed.
- `tests/controls-preview.mjs`: 4 groups passed, zero JavaScript errors. Verified all panel states, long-title auto sizing, notes committed on close, focus returned to the task, filtering/sorting, and responsive behavior at 375/768/1024px.
- `tests/focus-e2e.mjs` against the preview URL: 11 groups passed, zero JavaScript errors. Covers projects, icon/color, subtasks, custom fields/rules, autosave, List/Table/Board, filters, undo, backup import/export, mobile and corrupt-data handling.
- Inspected actual screenshots of closed, normal and expanded panels, and the mobile layout. Fixed the mobile header's clipped navigation before recapturing.
- Tests used isolated Edge contexts with sample workspace data. No native SQLite data was edited.

Screenshots: `outputs/controls-closed.png`, `controls-panel.png`, `controls-expanded.png`, `controls-mobile.png`, `controls-mobile-detail.png`.

Preview: http://127.0.0.1:1420/

Final result: passed for browser preview. Windows packaging/native QA remains pending user review.
