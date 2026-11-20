# Comfortable workspace preview

Approved scope: improve readability, resize columns, show/hide columns, and offer dropdown color presets. The user approved packaging this design as Windows release 1.3.0.

## Typography

- Default task titles: 16px; supporting controls: 14px; captions: 12px.
- Small: 14/13/12px. Large: 18/16/14px.
- Font scale persists globally under `mynote.focus.preferences`.
- Task rows grow from 42px to 48px to 54px with the selected size.

## Columns

- List headers have pointer and keyboard resize handles. Arrow keys move 10px, Shift + arrow moves 50px, Enter or double-click fits content, Home restores the column's default width.
- The Cột menu offers visibility checkboxes, numeric widths, auto-fit buttons and a reset action. The task-name column stays visible.
- Widths and visibility persist separately per project, All Tasks and Today under `mynote.columns.v1.<scope>` on the current machine. They are display preferences and do not change workspace backups or SQLite task data.
- Parent and subtask rows share the same column definitions. A horizontal scroll area contains wide lists.

## Dropdown colors

- Twelve named presets include purple, blue, sky, teal, green, yellow, orange, red, pink, lavender, mint and slate.
- Users can also enter a hex color or use the native custom picker. The existing equality-rule storage format is preserved.
- Arrow keys navigate the palette. Escape closes the palette while keeping the field editor open. The popover opens above its trigger when needed to fit inside the editor.

## Task option menus

- Priority and custom dropdown fields use a shared accessible Select with a white popup surface, individually colored labels and a selected check mark. Priority choices include a flag icon; custom colored choices include a dot.
- The popup is at least 220px wide, fits available viewport space and supports keyboard navigation, typeahead, Escape and focus return. In a native HTML dialog it is portaled into that dialog to remain interactive in the browser top layer.
- Display colors come from each option's own conditional rules, never the currently selected option's inherited background. Clearing a custom dropdown removes the colored trigger state.
- The default priority column is 160px. User-configured column widths are preserved.

## Deferred

Recurring tasks, templates, calendar, named saved views and dependencies are recommendations for later, outside this preview's scope.
