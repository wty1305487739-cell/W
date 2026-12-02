param([switch]$DryRun)
$ErrorActionPreference = 'Stop'
$repoPath = Split-Path -Parent $PSScriptRoot
$localPath = Join-Path $repoPath '.git/release-local.json'
$pythonPath = $null
if (Test-Path -LiteralPath $localPath) {
    $local = Get-Content -LiteralPath $localPath -Raw -Encoding utf8 | ConvertFrom-Json
    if ($local.python -and (Test-Path -LiteralPath $local.python)) { $pythonPath = $local.python }
}
if (-not $pythonPath) {
    $pythonCommand = Get-Command python3,python -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $pythonCommand) { throw '需要 Python 3.10 或更新版本。' }
    $pythonPath = $pythonCommand.Source
}
$releaseArguments = @('-X','utf8',(Join-Path $PSScriptRoot 'release.py'),'finish')
if ($DryRun) { $releaseArguments += '--dry-run' }
Push-Location $repoPath
try { & $pythonPath @releaseArguments; $releaseExit = $LASTEXITCODE }
finally { Pop-Location }
exit $releaseExit
