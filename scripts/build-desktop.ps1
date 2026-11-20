param([ValidateSet('build','bundle','test','dev')][string]$Mode = 'build')
$ErrorActionPreference = 'Stop'
$projectPath = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectPath
$localCargo = Join-Path $projectPath '.tools\cargo\bin'
if (Test-Path -LiteralPath (Join-Path $localCargo 'cargo.exe')) {
    $env:CARGO_HOME = Join-Path $projectPath '.tools\cargo'
    $env:RUSTUP_HOME = Join-Path $projectPath '.tools\rustup'
    $env:PATH = $localCargo + ';' + $env:PATH
}
$compilerRoot = Join-Path $env:USERPROFILE '.mynote-build\msvc'
if (Test-Path -LiteralPath (Join-Path $compilerRoot 'VC\Tools\MSVC')) {
    $vcVersion = Get-ChildItem -LiteralPath (Join-Path $compilerRoot 'VC\Tools\MSVC') -Directory | Sort-Object Name -Descending | Select-Object -First 1
    $sdkRoot = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10'
    $sdkVersion = Get-ChildItem -LiteralPath (Join-Path $sdkRoot 'Lib') -Directory | Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'um\x64\kernel32.lib') } | Sort-Object Name -Descending | Select-Object -First 1
    if (!$sdkVersion) { throw 'Windows SDK installation has not completed.' }
    $env:PATH = (Join-Path $vcVersion.FullName 'bin\Hostx64\x64') + ';' + (Join-Path $sdkRoot ('bin\'+$sdkVersion.Name+'\x64')) + ';' + $env:PATH
    $env:INCLUDE = (Join-Path $vcVersion.FullName 'include') + ';' + (Join-Path $sdkRoot ('Include\'+$sdkVersion.Name+'\ucrt')) + ';' + (Join-Path $sdkRoot ('Include\'+$sdkVersion.Name+'\shared')) + ';' + (Join-Path $sdkRoot ('Include\'+$sdkVersion.Name+'\um'))
    $env:LIB = (Join-Path $vcVersion.FullName 'lib\x64') + ';' + (Join-Path $sdkVersion.FullName 'ucrt\x64') + ';' + (Join-Path $sdkVersion.FullName 'um\x64')
}
if (!(Get-Command cargo -ErrorAction SilentlyContinue)) { throw 'Rust/Cargo is required to build the Windows application.' }
$env:CARGO_TARGET_DIR = Join-Path $env:USERPROFILE '.mynote-build\target'
if ($Mode -eq 'test') {
    & cargo test --release --features custom-protocol --manifest-path src-tauri\Cargo.toml
    exit $LASTEXITCODE
}
if ($Mode -eq 'dev') {
    & node node_modules\@tauri-apps\cli\tauri.js dev
    exit $LASTEXITCODE
}
if ($Mode -eq 'bundle') {
    & node node_modules\@tauri-apps\cli\tauri.js bundle --features custom-protocol --bundles nsis
} else {
    & node node_modules\@tauri-apps\cli\tauri.js build --features custom-protocol
}
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
$releasePath = Join-Path $projectPath 'outputs\release'
New-Item -ItemType Directory -Path $releasePath -Force | Out-Null
$desktopConfig = Get-Content -LiteralPath (Join-Path $projectPath 'src-tauri\tauri.conf.json') -Raw | ConvertFrom-Json
$installerName = $desktopConfig.productName + '_' + $desktopConfig.version + '_x64-setup.exe'
$installer = Get-Item -LiteralPath (Join-Path $env:CARGO_TARGET_DIR ('release\bundle\nsis\' + $installerName)) -ErrorAction SilentlyContinue
if (!$installer) { throw 'Build completed without an NSIS installer.' }
Copy-Item -LiteralPath $installer.FullName -Destination (Join-Path $releasePath ($desktopConfig.productName + '-Setup.exe')) -Force
Copy-Item -LiteralPath (Join-Path $env:CARGO_TARGET_DIR 'release\mynote.exe') -Destination (Join-Path $releasePath ($desktopConfig.productName + '.exe')) -Force
Get-Item -LiteralPath (Join-Path $releasePath ($desktopConfig.productName + '-Setup.exe')),(Join-Path $releasePath ($desktopConfig.productName + '.exe')) | Select-Object Name,Length
