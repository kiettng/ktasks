$ErrorActionPreference = 'Stop'
$projectPath = Split-Path -Parent $PSScriptRoot
$destination = Join-Path $projectPath 'outputs\ktasks-source.zip'
$sourceFolders = @('app','components','db','docs','desktop','drizzle','examples','hooks','lib','public','scripts','src-tauri','tests','vendor','worker')
$rootNames = @('.gitignore','.npmrc','.gitattributes','CHANGELOG.md','cloudflare-env.d.ts','components.json','desktop.vite.config.ts','design-qa.md','drizzle.config.ts','eslint.config.mjs','next.config.ts','package.json','pnpm-lock.yaml','pnpm-workspace.yaml','postcss.config.mjs','README.md','Start-KTASKS.cmd','tsconfig.json','vite.config.ts')
$sourceFiles = @($rootNames | ForEach-Object { Get-Item -LiteralPath (Join-Path $projectPath $_) })
foreach ($folderName in $sourceFolders) {
    $sourceFiles += Get-ChildItem -LiteralPath (Join-Path $projectPath $folderName) -File -Recurse |
        Where-Object { $_.FullName -notmatch '\\src-tauri\\(target|gen)\\' -and $_.Name -notmatch '^\.env|\.sqlite3|\.log$' }
}
New-Item -ItemType Directory -Path (Split-Path -Parent $destination) -Force | Out-Null
Add-Type -AssemblyName System.IO.Compression
$stream = [System.IO.File]::Open($destination, [System.IO.FileMode]::Create)
$archive = [System.IO.Compression.ZipArchive]::new($stream, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($sourceFile in ($sourceFiles | Sort-Object FullName -Unique)) {
        $relativePath = $sourceFile.FullName.Substring($projectPath.Length + 1).Replace('\','/')
        $entry = $archive.CreateEntry('ktasks/' + $relativePath, [System.IO.Compression.CompressionLevel]::Optimal)
        $entryStream = $entry.Open()
        $inputStream = [System.IO.File]::OpenRead($sourceFile.FullName)
        try { $inputStream.CopyTo($entryStream) } finally { $inputStream.Dispose(); $entryStream.Dispose() }
    }
} finally { $archive.Dispose(); $stream.Dispose() }
Get-Item -LiteralPath $destination | Select-Object FullName,Length
