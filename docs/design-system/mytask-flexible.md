# MYTASK — flexible workspace preview

Approved scope (2026-11-11): rename to MYTASK with a new icon; replace remaining toolbar select boxes; configure sort column/direction and grouping; let List/Board share the grouping; reorder columns; configure priority colors; tint Board backgrounds with configured group colors. The user approved this preview and requested the Windows 1.4.0 release build.

## Brand and compatibility

- Purple rounded task-sheet icon with a white page and check mark, supplied as SVG plus generated Tauri icon assets.
- Visible web/native titles, product name, dialogs and backup filenames use MYTASK.
- The application identifier `com.mynote.focusdesk`, SQLite filename, legacy browser storage keys and workspace version remain unchanged to preserve existing data. Rust's internal crate/binary name also remains unchanged; the release-copy script uses the configured product name for the delivered filenames.
- MYNOTE 1.3.0 is archived under ../archive/releases/v1.3.0. Native MYTASK 1.4.0 release verification is recorded in ../testing/TEST-RESULTS.md.

## Controls and sorting

- Shared accessible Radix Select controls replace native selects in the task toolbar, including status filter, grouping and font size.
- The sort popover selects any displayed/core/custom field plus ascending/descending direction. Numbers compare numerically, dates chronologically, priorities/statuses by their declared order and text using Vietnamese collation. Missing values remain last in either direction.
- Sort and group choices are stored per project/scope on the current machine and shared by List/Board. Deleting a referenced custom field falls back to a valid default.

## Groups and Board

- Group by status, priority, project, due date or any project custom field; optionally show one ungrouped list/board.
- Dropdown choices and checkbox states remain available as empty Board destinations. Missing custom/date values have a separate empty group. False and zero retain their real values.
- Creating within a group preselects that group's value. Dropping a Board card updates the grouped field. Moving across projects retains compatible fields and asks before dropping incompatible values.
- Header labels use the configured solid color with contrasting text. Board surfaces use the same color at approximately 7.5% opacity. Priority and custom-dropdown groups use their own configured colors.

## Columns and colors

- Header grips support HTML drag/drop and Alt + Left/Right. The Columns menu provides move-up/down buttons as a pointer and keyboard alternative.
- Name, status and custom columns can all change position. Parent/subtask cells render from the same ordered column definitions. Widths, hidden state and order persist per project; new fields append safely.
- Priority colors are configurable in project field settings and global settings using the preset/custom color picker. They apply to selectors, badges, groups and Board tinting and are included in workspace JSON backups.

Evidence and limitations: see `../qa/design-qa-mytask.md`. Packaged Windows and legacy-profile checks are recorded in ../testing/TEST-RESULTS.md.
