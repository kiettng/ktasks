# MYTASK preview QA — 2026-11-11

## Verification

- TypeScript: passed.
- Model/storage/view tests: 24 passed, including old-backup compatibility and priority color validation, numeric ascending/descending sorting, missing-value ordering, false/zero grouping, group updates, compatible project transfers, column-order recovery and scope key isolation.
- Browser scenarios: 36 groups passed (general 11; hierarchy 3; detail controls 4; inline editing 5; display customization 4; task selectors 4; flexible workspace 5).
- All browser suites reported zero page JavaScript errors.
- Production static frontend compilation: passed.
- Preview verification preserved the prior EXE/setup; the subsequent approved MYTASK 1.4.0 build is recorded in ../testing/TEST-RESULTS.md.

## New user flows verified

1. MYTASK title and icon; custom toolbar controls; sorting by a numeric custom field in both directions; empty values last; status filter and font scale.
2. Shared List/Board custom-field grouping, quick creation preset, full-form group preset, and Board drop updating the custom value in stored data.
3. Saving priority colors in field settings; distinct priority Board colors; modifying status color and seeing the corresponding status Board background change; priority drop updating both stored value and visible badge.
4. Header drag/drop, Alt + arrow movement, Columns-menu move buttons, reordered name column and aligned subtask cells, and reload persistence.
5. Project-specific preferences, cancel/accept confirmation for project transfers that remove incompatible fields, and responsive widths 1024/768/375 without page-level horizontal overflow.

Existing suites additionally verify editing all field types, backup import/export and corrupted-backup protection, task/subtask persistence, detail focus handling, 375px mobile dialogs and short landscape viewport selection menus.

## Preview artifacts

- `outputs/mytask-sort.png`
- `outputs/mytask-board-category.png`
- `outputs/mytask-board-priority.png`
- `outputs/mytask-board-status.png`
- `outputs/mytask-columns.png`
- `outputs/mytask-mobile.png`

Tests use isolated browser contexts with generated sample data. Installed app data was not read or changed. Group/sort/column preferences are machine-local display settings; priority colors are workspace data included in JSON backup. The subsequent approved native runtime checks and generated-installer identity checks are recorded in ../testing/TEST-RESULTS.md.
