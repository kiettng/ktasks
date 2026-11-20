# KTASKS 1.5.0 visual QA — 2026-11-14

final result: passed

## Grounding and environment

Source: the user's codex-clipboard-4937639f-81ff-404c-84dc-901c9ab435a0.png (1741 × 830 pixels). Implementation: outputs/ktasks-preview.png at a 1741 × 830 CSS viewport and deviceScaleFactor 1, with MLC/KIMSTEEL sample projects, matching task titles, selected task, List view, right detail pane and 14px text option. Source and latest implementation were opened together in the same comparison call.

The source includes a thin black/rounded outer window frame, excluded from app-content fidelity judgments. Intentional changes: KTASKS branding, Docs tab, row-format action and actual checkbox PMIS controls requested by the user. Existing brand assets and the matching icon set were reused. In-app Browser tools are unavailable; the established isolated Edge/Playwright workflow was used in Codex Desktop.

## Iteration findings and fixes

- P2: actions sat on the tabs row instead of the project header; fixed alignment and recaptured.
- P2: inherited sidebar/property spacing was too tall; reduced margins/gaps and recaptured the same viewport/state.
- P2: native controls and saturated labels differed from the source; used shared menus and pastel badges with contrast-checked text.
- P2: compact status/priority labels clipped; reduced internal icon/gap spacing and verified full labels.
- P2: search icon overlapped text after compacting the input; restored left padding and recaptured.
- P2: Columns popup exceeded the mobile viewport; portaled/positioned it against viewport bounds. The 375px test now passes.

Final comparison: no remaining P0/P1/P2 findings. P3 differences in font metrics/panel spacing do not clip controls or block use. The detail panel scrolls to its full content.

## Additional evidence

- outputs/ktasks-docs-preview.png and ktasks-docs.png: project notes/autosave.
- outputs/ktasks-row-preview.png and ktasks-rules.png: row tint/prioritized rules.
- outputs/ktasks-wrap.png: multiline text cells.
- 29 model/storage/color tests passed, including 4.5:1 checks for solid/pastel badges across 4,096 sampled colors.
- 40 browser scenario groups passed, including 375/768/1024px responsiveness; zero page JavaScript errors.
- TypeScript passed. Native release verification is recorded in ../testing/TEST-RESULTS.md after packaging.

React review: stable note/rule IDs, functional workspace updates, no conditional hooks, escaped text, keyboard/focus labels and shared persistence queue. Project edits preserve new data and deleted fields remove dependent rules.
