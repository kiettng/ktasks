# Installer identity across the MYNOTE → MYTASK → KTASKS rename

`template.nsi` comes from the official Tauri NSIS template:
https://github.com/tauri-apps/tauri/blob/dev/crates/tauri-bundler/src/bundle/windows/nsis/installer.nsi

Retrieved 2026-11-11. The only functional modifications pin the existing uninstall registry key to `Software\Microsoft\Windows\CurrentVersion\Uninstall\MYNOTE` and installation-directory/language key to `Software\mynote\MYNOTE`.

Tauri's default template derives these from the visible product name. Keeping these internal keys stable lets the normal installer maintenance flow find MYNOTE 1.x while displaying KTASKS. The bundle identifier and database path remain unchanged too. Existing Windows installer behavior, confirmation pages and user-data removal choice otherwise follow the upstream template.

When upgrading Tauri, review the current upstream template and reapply only the two identity overrides. `scripts/build-desktop.ps1 -Mode bundle` can regenerate the installer from an already compiled executable when only installer configuration changes.
