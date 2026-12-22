param(
    [string]$RepoPath,
    [switch]$Build,
    [switch]$E2E
)
. (Join-Path $PSScriptRoot '_common.ps1')
$RepoPath = Get-RepoPath $RepoPath
if (-not (Test-Path -LiteralPath (Join-Path $RepoPath 'package.json'))) { throw "No package.json in $RepoPath. Run MVP-02 first." }

$tasks = @('lint', 'typecheck', 'test')
if ($Build) { $tasks += 'build' }
if ($E2E) { $tasks += 'test:e2e' }

Push-Location -LiteralPath $RepoPath
$failed = @()
try {
    foreach ($t in $tasks) {
        Write-Output "==> pnpm $t"
        & pnpm run $t
        if ($LASTEXITCODE -ne 0) { $failed += $t }
    }
} finally { Pop-Location }

if ($failed.Count -gt 0) { Write-Output ("VERIFY FAILED: {0}" -f ($failed -join ', ')); exit 1 }
Write-Output ("VERIFY OK: {0}" -f ($tasks -join ', '))
