# Direct task editing and dropdown colors — preview

Approved scope: create/edit tasks directly in List, stronger colors, color selection alongside dropdown options, and removal of the Table tab. The preview was approved and Windows 1.2.0 has been built and verified.

## Behavior

- Main Add Task and group Add actions open an inline quick-create form. Project selection is available in All Tasks. The detailed form remains available and receives the draft already entered.
- Task name uses the pencil action for inline editing; Enter/blur commits, Escape cancels. Status, priority, due date and custom fields can be edited without opening task details.
- List and Board remain available, with Overview for statistics. A stored Table preference migrates to List.
- Dropdown choices have a color picker beside each name and another color picker for new choices. Existing equality rules store option colors, so the workspace format and SQLite schema are unchanged. Renaming a choice preserves task selections.
- Status, priority and dropdown labels use solid colors with an automatically selected black/white foreground. UI UX Pro Max verified guidance: color contrast text labels, UX/Accessibility, minimum 4.5:1.

## Checks

- TypeScript: passed.
- Unit tests: 16 passed, including foreground contrast across 4,096 sampled colors.
- Existing browser functional suite: 11 groups passed.
- Subtask hierarchy suite: 3 groups passed.
- Detail panel/filter/responsive suite: 4 groups passed.
- New inline editing suite: 5 groups passed. Covers all main editing controls, task creation without a modal, All Tasks project selection, empty projects, legacy preference migration, option colors/renaming, persistence, and carrying drafts into the detailed form.
- Zero page JavaScript errors in the browser suites.
- Quick-create preview checked at 375/768/1024/1440px. Visually inspected List, inline editing, quick creation, dropdown editor and mobile quick creation.
- Tests use isolated sample browser data. The installed Windows application, user SQLite and existing installer were not modified.

Evidence: outputs/inline-list.png, inline-edit.png, inline-quick.png, inline-dropdown.png and inline-mobile-quick.png.

Preview: http://127.0.0.1:1420/

Final result: passed for preview and Windows 1.2.0 release. All 7 native groups passed, including direct task editing and dropdown color assignment. The installer passed integrity and payload checks. See ../testing/TEST-RESULTS.md for complete coverage and remaining manual installation checks.
