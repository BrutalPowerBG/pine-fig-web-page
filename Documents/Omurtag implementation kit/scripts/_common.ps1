$ErrorActionPreference = 'Stop'
$KitRoot = Split-Path -Parent $PSScriptRoot
$ProgressFile = Join-Path $KitRoot 'PROGRESS.md'
$PlanFile = Join-Path $KitRoot 'IMPLEMENTATION_PLAN.md'

function Get-RepoPath {
    param([string]$Override)
    # Precedence: -RepoPath argument, then $env:OMURTAG_REPO, then RepoPath: in PROGRESS.md.
    # Relative paths are resolved against the kit folder so the value works on any machine.
    $path = $Override
    if (-not $path) { $path = $env:OMURTAG_REPO }
    if (-not $path) {
        $line = Get-Content -LiteralPath $ProgressFile | Where-Object { $_ -match '^RepoPath:\s*(.+)$' } | Select-Object -First 1
        if (-not $line) { throw "RepoPath not found in $ProgressFile" }
        $path = ($line -replace '^RepoPath:\s*', '').Trim()
    }
    if (-not [System.IO.Path]::IsPathRooted($path)) { $path = Join-Path $KitRoot $path }
    return [System.IO.Path]::GetFullPath($path)
}

function Get-Steps {
    $steps = @()
    foreach ($l in Get-Content -LiteralPath $ProgressFile -Encoding UTF8) {
        if ($l -match '^- \[( |x|X)\] ([A-Z0-9]+-\d+) (.+)$') {
            $steps += [pscustomobject]@{ Done = ($Matches[1] -ne ' '); Id = $Matches[2]; Title = $Matches[3] }
        }
    }
    return $steps
}
