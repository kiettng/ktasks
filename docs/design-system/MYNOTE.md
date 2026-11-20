# MYNOTE — Base-inspired workspace

Reference: user-supplied Base screenshot, `outputs/base-reference.png`.
Guidance: UI UX Pro Max, installed from https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.

Verified style search: `dense data table --domain style` → **data-dense-dashboard**, active: compact 12–14px table text, 36px rows, neutral surfaces, sticky headers and functional filters. React search `focus --stack react` → focus management for dialogs, active for React 19.2.x. Existing native dialogs retain keyboard trapping and return focus.

The broad design-system searches also returned landing-page patterns; these were unsuitable for this working app and were not applied. Icon searches did not return a verified table match; the existing Lucide family is retained based on the source screenshot's outline icons and consistency with the existing code.

## Decisions

- Adapt the Base layout to the existing personal-project product; do not reproduce its team/OKR fields or other people's data.
- Navy navigation (`--sidebar`), white workspace (`--paper`/`--bg`), blue primary action (`--green`, existing compatibility token), neutral text (`--ink`/`--muted`) and thin grid lines (`--line`).
- Desktop body/table text: Arial/Segoe UI, 12–13px; title 22px. Mobile form inputs 16px. Desktop rows around 38px, mobile 44px.
- Global/project Overview is a tab; task views devote the screen to data. Keep List, Table and Board.
- Full status/custom-rule cell fills; compute black or white foreground from luminance so arbitrary user color choices keep readable labels.
- Sticky table headers and task-name column on desktop. At 375px, horizontal scrolling stays within the table and the title column is not frozen over the other columns.
- Primary actions use semantic buttons; status menus provide an alternative to Board dragging; native dialogs trap focus. Reduced-motion preferences supported.

Implementation: `app/base-theme.css` overrides the prior theme without changing stored data or schema. Core color tokens reuse the existing styling system; task/project colors remain user data.
